# synergychat
boot.dev Learn Kubernetes course

K8's install / getting started: <https://kubernetes.io/docs/tasks/tools/>
For Win/WSL Docker desktop pre-req
For Linux, a Docker Driver

For this project install minikube: <https://minikube.sigs.k8s.io/docs/start/>

## Some takeaways:
- node          =   physical hardware (or perhaps a VM) running Docker / k8s
- deployment    =   a configuration to create pods
- pod           =   lightweight "vm" running your app
- configmap     =   place for environment vars / similar. Not secure.
- replicaset    =   manages having the right number of pods... Wrapped by Deployment might only see it referenced as a consequence of other config.
- service       =   exposes a cluster of pods to the internal network via a common IP
- gateway       =   a(n external) tool to provide access to the pod from external networks
- storage       =   is ephemeral by default / will disappear on pod destruction
- pvc           =   persistent volume claim. Data that will survive pod destruction and can be shared within the cluster.
- namespaces    =   a grouping of nodes, can help with security / least access model.


## Sample commands:
### k8s
kubectl version
kubectl create deployment synergychat-web --image=docker.io/bootdotdev/synergychat-web:latest

kubectl get deployments
kubectl get pods \# -o wide \# for a different view
kubectl get configmaps
kubectl get services \# svc for short, shows internal/external IPs and ports exposed for the services
kubectl get replicasets

kubectl describe <pod|svc|deployment|etc> \# provides more detail than get

kubectl logs \#<podname>
kubectl delete pod \#<podname>
kubectl proxy \# Provide "external" access to k8s API

kubectl port-forward synergychat-web-76dd6b65c5-9fxdc 8080:8080 \# forward <podname>
kubectl edit deployment synergychat-web \# view / edit deployment config

kubectl apply -f web-deployment.yaml \# Apply a config, multiple -f <file> OK -f <glob> not OK

\# this was used as a gateway:
kubectl apply --server-side -f https://github.com/envoyproxy/gateway/releases/download/v1.5.1/install.yaml

kubectl cluster-info
kubectl get svc -A \# shows details about all services in all namespaces

kubectl -n crawler get pod \# work in a specific namespace

### minikube
minikube version
minikube start --extra-config "apiserver.cors-allowed-origins=["http://boot.dev"]" \# cors specific for this course
minikube stop
minikube dashboard --port=63840 \# access minikube dashboard
minikube logs --file=mk.log \# export logs to a file, this was 2000+ lines
minikube ip \# seems to be the "external" exposed IP. Doesn't seem to work in Windows.

minikube tunnel -c --bind-addr="127.0.0.1"
- Note: bind-addr may be req in some Linux distros (Arch), the output can indicate if it's worked.
- If you see: "requires privileged ports to be exposed: [80]", it _should_ be working.
-- As a sub note: this isn't foolproof. If port 80 is in use, it will lie to you and not error.
-- I found you may need to run sudo -E minikube tunnel -c (--bind-addr as req) on occasion to clean up connections ungracefully shutdown.
- If you didn't used bind-addr, and you see the following, solid chance it isn't forwarding:
      Status:    
        machine: minikube
        pid: 604706
        route: 10.96.0.0/12 -> 192.168.49.2
        minikube: Running


### Other config for this course:
/etc/hosts Linux / WSL
c:\\Windows\\System32\\drivers\\etc\\hosts \# Will likely need to be edited in windows
add:
127.0.0.1 synchat.internal
127.0.0.1 synchatapi.internal

The gateway uses URL based routing.

NOTE: you can use curl to override DNS
curl --resolve synchat.internal:80:127.0.0.1 http://synchat.internal
- You may need to play a bit. In Linux you might have access via "minikube ip" and checking "kubectl get svc -A" for internal ports


### Bonus: playing in a pod
kubectl exec -it <pod> -- /bin/bash \# -it for an interactive session.

sed -i 's/stable/bookworm/g' /etc/apt/sources.list.d/debian.sources \# may be needed to fix apt if you're running older "stable"
- Ensure you understand the implications of the above :)

apt works in debian-slim builds some things that I found handy:
- apt update \# if this works without error, apt install should work
- inetutils-ping
- route2 # ip addr
- curl
- vi # or other editor of you choice, though I somewhat made do with sed, cat and append (echo "something" >> file)

I tested things like:
- Local connectivity
- Connectivity to the service IP
- curl Internal vs external ports via "ip addr" / 127.0.0.1 vs service IP
- Pinging nodes
- getent hosts <dns name to resolve> \# saved installing nslookup / similar. Ping can resolve also.
- etc


### Bonus: other learnings:
- Get names right. This in the crawler-service will give you access to the crawler IP:
      selector:
        app: synergychat-crawler
- This... Will not... And you may waste hours testing to try to determine why the api can't reach the crawler...
      selector:
        app: synergychat-web
- At least it was fun....?

