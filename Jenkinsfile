def runCommand(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

pipeline {
    agent any

    options {
        skipDefaultCheckout()
    }

    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                checkout scm
            }
        }

        stage('Build and test') {
            parallel {
                stage('Backend') {
                    tools {
                        maven 'maven'
                    }
                    environment {
                        DOCKER_HOST = 'tcp://localhost:2375'
                        TESTCONTAINERS_HOST_OVERRIDE = 'docker'
                    }
                    steps {
                        dir('backend') {
                            script {
                                def testcontainersEnv = []
                                def dockerHost = env.DOCKER_HOST
                                def usesLocalDocker = !dockerHost || dockerHost == 'unix:///var/run/docker.sock'

                                if (isUnix() && usesLocalDocker && !env.TESTCONTAINERS_HOST_OVERRIDE &&
                                    sh(
                                        label: 'Detect Docker Desktop host',
                                        script: 'test -f /.dockerenv && test -S /var/run/docker.sock && getent hosts host.docker.internal >/dev/null 2>&1',
                                        returnStatus: true
                                    ) == 0) {
                                    testcontainersEnv = ['TESTCONTAINERS_HOST_OVERRIDE=host.docker.internal']
                                }

                                withEnv(testcontainersEnv) {
                                    runCommand 'mvn -B -ntp verify'
                                }
                            }
                        }
                    }
                }

                stage('Frontend') {
                    tools {
                        nodejs 'nodejs'
                    }
                    steps {
                        dir('frontend') {
                            script {
                                runCommand 'npm ci'
                                runCommand 'npm test -- --reporter=default --reporter=junit --outputFile.junit=vitest-junit.xml'
                                runCommand 'npm run build'
                            }
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            junit testResults: 'backend/target/surefire-reports/TEST-*.xml,frontend/vitest-junit.xml',
                allowEmptyResults: true
        }
        success {
            archiveArtifacts artifacts: 'backend/target/app.jar,frontend/dist/**', fingerprint: true
        }
    }
}
