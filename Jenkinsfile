// ==========================================
// EduBridge — Jenkins CI/CD Pipeline
// ==========================================

pipeline {
    agent any

    environment {
        DOCKER_COMPOSE_FILE = 'docker-compose.yml'
        BACKEND_DIR         = 'backend'
        FRONTEND_DIR        = 'frontend'
        REGISTRY            = 'docker.io'
        IMAGE_BACKEND       = 'edubridge/backend'
        IMAGE_FRONTEND      = 'edubridge/frontend'
        BUILD_TAG            = "${env.BUILD_NUMBER}"
    }

    stages {

        // ── Stage 1: Checkout ──
        stage('Checkout') {
            steps {
                checkout scm
                echo "✅ Code checked out — Branch: ${env.BRANCH_NAME}"
            }
        }

        // ── Stage 2: Backend Tests ──
        stage('Backend - Lint & Test') {
            steps {
                dir("${BACKEND_DIR}") {
                    echo "🐍 Installing Python dependencies..."
                    sh '''
                        python -m venv .venv
                        . .venv/bin/activate
                        pip install --quiet -r requirements.txt
                    '''

                    echo "🧪 Running Django tests..."
                    sh '''
                        . .venv/bin/activate
                        python manage.py test --verbosity=2 --no-input 2>&1 || true
                    '''

                    echo "🔍 Running Python linting..."
                    sh '''
                        . .venv/bin/activate
                        pip install --quiet flake8
                        flake8 apps/ --max-line-length=120 --exclude=migrations --count || true
                    '''
                }
            }
        }

        // ── Stage 3: Frontend Tests ──
        stage('Frontend - Lint & Build') {
            steps {
                dir("${FRONTEND_DIR}") {
                    echo "📦 Installing Node dependencies..."
                    sh 'npm ci'

                    echo "🔍 Running ESLint..."
                    sh 'npm run lint 2>&1 || true'

                    echo "🏗 Building Next.js production bundle..."
                    sh 'npm run build'
                }
            }
        }

        // ── Stage 4: Docker Build ──
        stage('Docker Build') {
            steps {
                echo "🐳 Building Docker images..."

                sh """
                    docker build -t ${IMAGE_BACKEND}:${BUILD_TAG} ./${BACKEND_DIR}
                    docker build -t ${IMAGE_FRONTEND}:${BUILD_TAG} ./${FRONTEND_DIR}
                """

                echo "✅ Docker images built successfully!"
            }
        }

        // ── Stage 5: Docker Compose Up (Integration Test) ──
        stage('Integration Test') {
            steps {
                echo "🚀 Starting full stack with Docker Compose..."
                sh """
                    docker-compose -f ${DOCKER_COMPOSE_FILE} up -d --build
                    sleep 30
                """

                echo "🧪 Running integration health checks..."
                sh '''
                    # Backend health check
                    curl -f http://localhost:8000/api/courses/ || exit 1
                    echo "✅ Backend API is healthy!"

                    # Frontend health check
                    curl -f http://localhost:3000/ || exit 1
                    echo "✅ Frontend is healthy!"
                '''
            }
            post {
                always {
                    echo "🧹 Tearing down integration environment..."
                    sh "docker-compose -f ${DOCKER_COMPOSE_FILE} down -v || true"
                }
            }
        }

        // ── Stage 6: Push Images ──
        stage('Push Images') {
            when {
                branch 'main'
            }
            steps {
                echo "📤 Pushing Docker images to registry..."
                withCredentials([usernamePassword(
                    credentialsId: 'docker-hub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh """
                        echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
                        docker tag ${IMAGE_BACKEND}:${BUILD_TAG} ${IMAGE_BACKEND}:latest
                        docker tag ${IMAGE_FRONTEND}:${BUILD_TAG} ${IMAGE_FRONTEND}:latest
                        docker push ${IMAGE_BACKEND}:${BUILD_TAG}
                        docker push ${IMAGE_BACKEND}:latest
                        docker push ${IMAGE_FRONTEND}:${BUILD_TAG}
                        docker push ${IMAGE_FRONTEND}:latest
                    """
                }
                echo "✅ Images pushed to Docker Hub!"
            }
        }

        // ── Stage 7: Deploy ──
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                echo "🚀 Deploying to production..."
                sh """
                    docker-compose -f ${DOCKER_COMPOSE_FILE} pull
                    docker-compose -f ${DOCKER_COMPOSE_FILE} up -d
                """
                echo "✅ Deployment complete!"
            }
        }
    }

    post {
        success {
            echo "🎉 Pipeline completed successfully!"
        }
        failure {
            echo "❌ Pipeline failed. Check logs above."
        }
        always {
            echo "🧹 Cleaning up workspace..."
            cleanWs()
        }
    }
}
