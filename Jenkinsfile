def run(String cmd) { if (isUnix()) { sh cmd } else { bat cmd } }

pipeline {
  agent {
  node {
    label 'built-in'
    customWorkspace 'C:/jenkins-ws/searchstore'
  }
}
  environment { CI = 'true' }
  stages {
    stage('Test backend') {
      steps { dir('backend') { script { run 'npm ci'; run 'npm test' } } }
    }
    stage('Test frontend') {
      steps { dir('frontend') { script { run 'npm ci'; run 'npm test -- --watchAll=false' } } }
    }
    stage('Build images') {
      steps { script { run 'docker compose -p searchstore-fullstack build' } }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'jwt-secret', variable: 'JWT_SECRET'),
                         string(credentialsId: 'admin-password', variable: 'ADMIN_PASSWORD')]) {
          script { run 'docker compose -p searchstore-fullstack up -d' }
        }
      }
    }
  }
}
