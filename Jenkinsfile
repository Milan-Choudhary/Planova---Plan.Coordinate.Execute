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
                    steps {
                        dir('backend') {
                            script {
                                runCommand 'mvn -B -ntp verify'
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
