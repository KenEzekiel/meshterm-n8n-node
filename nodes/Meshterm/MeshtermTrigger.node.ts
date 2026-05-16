import {
  IHookFunctions,
  IWebhookFunctions,
  INodeType,
  INodeTypeDescription,
  IWebhookResponseData,
  IRequestOptions,
} from 'n8n-workflow';

export class MeshtermTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Meshterm Trigger',
    name: 'meshtermTrigger',
    icon: 'file:meshterm.svg',
    group: ['trigger'],
    version: 1,
    subtitle: '=Listening as {{$parameter["agentName"]}}',
    description: 'Triggers when a message arrives for the configured agent',
    defaults: { name: 'Meshterm Trigger' },
    inputs: [],
    outputs: ['main'],
    credentials: [{ name: 'meshtermApi', required: true }],
    webhooks: [
      {
        name: 'default',
        httpMethod: 'POST',
        responseMode: 'onReceived',
        path: 'meshterm',
      },
    ],
    properties: [
      {
        displayName: 'Agent Name',
        name: 'agentName',
        type: 'string',
        default: 'n8n-worker',
        required: true,
        description: 'The agent name to register and listen as',
      },
    ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        return false;
      },
      async create(this: IHookFunctions): Promise<boolean> {
        const credentials = await this.getCredentials('meshtermApi');
        const baseUrl = (credentials.meshUrl as string).replace(/\/$/, '');
        const webhookUrl = this.getNodeWebhookUrl('default');
        const agentName = this.getNodeParameter('agentName') as string;

        const options: IRequestOptions = {
          method: 'POST',
          uri: `${baseUrl}/agents/register`,
          headers: { 'x-mesh-secret': credentials.apiSecret as string },
          body: {
            name: agentName,
            type: 'n8n',
            host: 'n8n',
            delivery_method: 'webhook',
            webhook_url: webhookUrl,
          },
          json: true,
        };

        await this.helpers.request(options);
        return true;
      },
      async delete(this: IHookFunctions): Promise<boolean> {
        const credentials = await this.getCredentials('meshtermApi');
        const baseUrl = (credentials.meshUrl as string).replace(/\/$/, '');
        const agentName = this.getNodeParameter('agentName') as string;

        const options: IRequestOptions = {
          method: 'PATCH',
          uri: `${baseUrl}/agents/${agentName}`,
          headers: { 'x-mesh-secret': credentials.apiSecret as string },
          body: { delivery_method: 'poll', webhook_url: '' },
          json: true,
        };

        try {
          await this.helpers.request(options);
        } catch (_) {
          // Best effort cleanup
        }
        return true;
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const body = this.getBodyData();
    return { workflowData: [[{ json: body }]] };
  }
}
