export const DEFAULT_DIAGRAM_TEMPLATE = `flowchart LR
    Client([Client / Browser]) --> WAF[Cloudflare / AWS WAF]
    WAF --> Ingress[Traefik / NGINX Ingress]
    
    subgraph K8S ["Kubernetes Cluster (0px Radius)"]
        direction TB
        Ingress --> APIGateway[API Gateway]
        APIGateway --> AuthSvc[Auth Service]
        APIGateway --> CoreAPI[Core Service]
        CoreAPI --> Cache[(Redis Cache)]
    end
    
    CoreAPI --> DB[(PostgreSQL + pgvector)]
    CoreAPI --> S3[(Object Store)]`
