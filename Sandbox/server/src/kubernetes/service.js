import {k8sCoreApi} from './config.js'

export const createService = async (sandboxId) => {
    const serviceManifest = {
        metadata: {
            name: `sandbox-service-${sandboxId}`,
            labels: {
               
                sandboxId: sandboxId
            }
        },
        spec: {
            selector: {
               
                sandboxId: sandboxId
            },
            ports: [
                {   name: "http",
                    protocol: "TCP",
                    port: 80,
                    targetPort: 5173
                    
                },
                {   name: "agent-http",
                    protocol: "TCP",
                    port: 3000,
                    targetPort: 3000,
                   
                }
            ],
            type: "ClusterIP"
        }
    }
    const response = await k8sCoreApi.createNamespacedService({
        namespace: "default",
        body: serviceManifest
    })
    return response;
}
export const deleteService=async(sandboxId)=>{
    const response=await k8sCoreApi.deleteNamespacedService({
        namespace: 'default',
        name: `sandbox-service-${sandboxId}`
    })
    return response
}
                