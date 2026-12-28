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
    stage('Push images') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub',
                         usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
          script {
            if (isUnix()) { sh 'echo $DH_PASS | docker login -u $DH_USER --password-stdin' }
            else { bat '@echo %DH_PASS%| docker login -u %DH_USER% --password-stdin' }
            for (name in ['backend', 'frontend']) {
              def image = "${env.DH_USER}/searchstore-${name}:${env.BUILD_NUMBER}"
              run "docker tag searchstore-fullstack-${name} ${image}"
              run "docker push ${image}"
            }
          }
        }
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG'),
                         usernamePassword(credentialsId: 'dockerhub',
                           usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
          script {
            for (name in ['backend', 'frontend']) {
              run "kubectl set image deployment/${name} ${name}=${env.DH_USER}/searchstore-${name}:${env.BUILD_NUMBER}"
            }
            run 'kubectl rollout status deployment/backend --timeout=600s'
            run 'kubectl rollout status deployment/frontend --timeout=180s'
          }
        }
      }
    }
  }
}
