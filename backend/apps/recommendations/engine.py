"""
AI Recommendation Engine — Hybrid approach:
  1. TensorFlow Neural Collaborative Filtering (NCF) for users with sufficient data
  2. Content-based filtering using course categories & features
  3. Popularity-based fallback for cold-start users
"""
import os
import numpy as np
import logging

logger = logging.getLogger(__name__)

# =====================================================
#  TensorFlow Neural Collaborative Filtering
# =====================================================
_tf_model = None
_user_encoder = None
_course_encoder = None


def _build_ncf_model(num_users, num_courses, embedding_dim=32):
    """Build a Neural Collaborative Filtering model."""
    import tensorflow as tf

    # User input
    user_input = tf.keras.layers.Input(shape=(1,), name='user_input')
    user_embedding = tf.keras.layers.Embedding(
        num_users + 1, embedding_dim, name='user_embedding'
    )(user_input)
    user_flat = tf.keras.layers.Flatten()(user_embedding)

    # Course input
    course_input = tf.keras.layers.Input(shape=(1,), name='course_input')
    course_embedding = tf.keras.layers.Embedding(
        num_courses + 1, embedding_dim, name='course_embedding'
    )(course_input)
    course_flat = tf.keras.layers.Flatten()(course_embedding)

    # NCF layers — concatenate + deep network
    concat = tf.keras.layers.Concatenate()([user_flat, course_flat])
    dense1 = tf.keras.layers.Dense(64, activation='relu')(concat)
    dropout1 = tf.keras.layers.Dropout(0.3)(dense1)
    dense2 = tf.keras.layers.Dense(32, activation='relu')(dropout1)
    dropout2 = tf.keras.layers.Dropout(0.2)(dense2)
    dense3 = tf.keras.layers.Dense(16, activation='relu')(dropout2)
    output = tf.keras.layers.Dense(1, activation='sigmoid', name='prediction')(dense3)

    model = tf.keras.Model(inputs=[user_input, course_input], outputs=output)
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model


def train_model():
    """Train the NCF model on user interaction data."""
    import tensorflow as tf
    from sklearn.preprocessing import LabelEncoder
    from apps.recommendations.models import UserInteraction
    from apps.courses.models import Course

    interactions = UserInteraction.objects.values_list('user_id', 'course_id', 'weight')
    if len(interactions) < 5:
        logger.info("Not enough interactions to train model (%d). Need at least 5.", len(interactions))
        return None

    user_ids = [i[0] for i in interactions]
    course_ids = [i[1] for i in interactions]
    weights = [min(i[2] / 5.0, 1.0) for i in interactions]  # Normalize to 0-1

    # Encode user and course IDs
    user_enc = LabelEncoder()
    course_enc = LabelEncoder()
    user_encoded = user_enc.fit_transform(user_ids)
    course_encoded = course_enc.fit_transform(course_ids)

    # Generate negative samples (courses user hasn't interacted with)
    all_course_ids = list(Course.objects.values_list('id', flat=True))
    positive_pairs = set(zip(user_ids, course_ids))
    neg_users, neg_courses, neg_labels = [], [], []

    for uid in set(user_ids):
        interacted = {cid for u, cid in positive_pairs if u == uid}
        non_interacted = [c for c in all_course_ids if c not in interacted]
        for cid in non_interacted[:len(interacted)]:  # Balance negatives
            neg_users.append(uid)
            neg_courses.append(cid)
            neg_labels.append(0.0)

    # Combine positive and negative
    all_users = list(user_encoded) + list(user_enc.transform(neg_users)) if neg_users else list(user_encoded)
    all_courses = list(course_encoded) + list(course_enc.transform(
        [c for c in neg_courses if c in course_enc.classes_]
    )) if neg_courses else list(course_encoded)
    all_labels = weights + neg_labels[:len(all_courses) - len(weights)]

    # Trim to same length
    min_len = min(len(all_users), len(all_courses), len(all_labels))
    all_users = np.array(all_users[:min_len])
    all_courses = np.array(all_courses[:min_len])
    all_labels = np.array(all_labels[:min_len])

    # Build and train
    model = _build_ncf_model(len(user_enc.classes_), len(course_enc.classes_))
    model.fit(
        [all_users, all_courses], all_labels,
        epochs=20, batch_size=32, verbose=0,
        validation_split=0.2,
    )

    # Save model
    model_dir = os.path.join(os.path.dirname(__file__), 'trained_model')
    os.makedirs(model_dir, exist_ok=True)
    model.save(os.path.join(model_dir, 'ncf_model.keras'))

    # Save encoders
    np.save(os.path.join(model_dir, 'user_classes.npy'), user_enc.classes_)
    np.save(os.path.join(model_dir, 'course_classes.npy'), course_enc.classes_)

    logger.info("NCF model trained on %d samples. Saved to %s", min_len, model_dir)
    return model


def load_model():
    """Load the trained NCF model."""
    global _tf_model, _user_encoder, _course_encoder
    import tensorflow as tf
    from sklearn.preprocessing import LabelEncoder

    model_dir = os.path.join(os.path.dirname(__file__), 'trained_model')
    model_path = os.path.join(model_dir, 'ncf_model.keras')

    if not os.path.exists(model_path):
        logger.info("No trained model found at %s", model_path)
        return False

    _tf_model = tf.keras.models.load_model(model_path)
    _user_encoder = LabelEncoder()
    _user_encoder.classes_ = np.load(os.path.join(model_dir, 'user_classes.npy'), allow_pickle=True)
    _course_encoder = LabelEncoder()
    _course_encoder.classes_ = np.load(os.path.join(model_dir, 'course_classes.npy'), allow_pickle=True)

    logger.info("NCF model loaded successfully.")
    return True


# =====================================================
#  Recommendation Logic
# =====================================================
def get_ncf_recommendations(user, courses, top_n=6):
    """Get AI-based recommendations using the trained NCF model."""
    global _tf_model, _user_encoder, _course_encoder

    if _tf_model is None or _user_encoder is None:
        return []

    try:
        user_encoded = _user_encoder.transform([user.id])[0]
    except ValueError:
        return []  # Unknown user

    predictions = []
    for course in courses:
        try:
            course_encoded = _course_encoder.transform([course.id])[0]
            score = _tf_model.predict(
                [np.array([user_encoded]), np.array([course_encoded])],
                verbose=0
            )[0][0]
            predictions.append((course, float(score)))
        except ValueError:
            continue  # Unknown course

    predictions.sort(key=lambda x: x[1], reverse=True)
    return predictions[:top_n]


def get_content_based_recommendations(user, courses, top_n=6):
    """Content-based filtering using category preferences and course features."""
    from apps.courses.models import Enrollment
    from collections import Counter

    # Find user's category preferences from enrolled courses
    enrolled_courses = Enrollment.objects.filter(student=user).select_related('course__category')
    category_counts = Counter(
        e.course.category_id for e in enrolled_courses if e.course.category_id
    )
    level_counts = Counter(
        e.course.level for e in enrolled_courses
    )

    enrolled_ids = set(e.course_id for e in enrolled_courses)

    scored = []
    for course in courses:
        if course.id in enrolled_ids:
            continue
        score = 0.0
        # Category match
        if course.category_id in category_counts:
            score += category_counts[course.category_id] * 3.0
        # Level proximity bonus
        if course.level in level_counts:
            score += level_counts[course.level] * 1.5
        # Popularity factor
        score += course.enrollments.count() * 0.5
        # Rating factor
        avg_rating = course.ratings.aggregate(
            avg=__import__('django.db.models', fromlist=['Avg']).Avg('rating')
        )['avg'] if hasattr(course, 'ratings') else None
        if avg_rating:
            score += avg_rating * 2.0

        scored.append((course, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:top_n]


def get_popularity_recommendations(courses, enrolled_ids, top_n=6):
    """Popularity-based fallback for cold-start or anonymous users."""
    popular = []
    for course in courses:
        if course.id in enrolled_ids:
            continue
        enrollment_count = course.enrollments.count()
        popular.append((course, enrollment_count))

    popular.sort(key=lambda x: x[1], reverse=True)
    return popular[:top_n]


def get_recommendations(user=None, top_n=6):
    """Main recommendation function — hybrid approach.

    Priority:
    1. NCF model (if trained and user has data)
    2. Content-based filtering (if user has enrollments)
    3. Popularity-based (fallback)
    """
    from apps.courses.models import Course, Enrollment

    all_courses = list(Course.objects.filter(is_published=True).select_related('category', 'instructor'))
    enrolled_ids = set()

    if user and user.is_authenticated:
        enrolled_ids = set(
            Enrollment.objects.filter(student=user).values_list('course_id', flat=True)
        )
        available = [c for c in all_courses if c.id not in enrolled_ids]

        # Try NCF first
        ncf_results = get_ncf_recommendations(user, available, top_n)
        if ncf_results:
            return {
                'method': 'ai_collaborative',
                'label': 'Recommended for You',
                'description': 'Based on your learning patterns and similar learners',
                'courses': ncf_results,
            }

        # Try content-based
        if enrolled_ids:
            from apps.courses.models import Enrollment as Enr
            enrolled_courses = Enr.objects.filter(student=user).select_related('course__category')
            from collections import Counter
            category_counts = Counter(
                e.course.category_id for e in enrolled_courses if e.course.category_id
            )

            scored = []
            for course in available:
                score = 0.0
                if course.category_id in category_counts:
                    score += category_counts[course.category_id] * 3.0
                score += course.enrollments.count() * 0.5
                scored.append((course, score))

            scored.sort(key=lambda x: x[1], reverse=True)
            if scored:
                return {
                    'method': 'content_based',
                    'label': 'Because You Enrolled In Similar Courses',
                    'description': 'Courses matching your interests and learning path',
                    'courses': scored[:top_n],
                }
    else:
        available = all_courses

    # Popularity fallback
    popular = get_popularity_recommendations(available, enrolled_ids, top_n)
    return {
        'method': 'popularity',
        'label': 'Trending Courses',
        'description': 'Most popular courses on EduBridge',
        'courses': popular,
    }
