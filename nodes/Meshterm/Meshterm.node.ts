import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  IRequestOptions,
} from 'n8n-workflow';

export class Meshterm implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Meshterm',
    name: 'meshterm',
    icon: 'file:meshterm.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Interact with meshterm agent mesh',
    defaults: { name: 'Meshterm' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'meshtermApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Send Message', value: 'sendMessage' },
          { name: 'List Agents', value: 'listAgents' },
          { name: 'Get Messages', value: 'getMessages' },
          { name: 'Skills Announce', value: 'skillsAnnounce' },
          { name: 'Skills List', value: 'skillsList' },
          { name: 'Skills Install', value: 'skillsInstall' },
        ],
        default: 'sendMessage',
      },
      // Send Message
      {
        displayName: 'To',
        name: 'to',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['sendMessage'] } },
      },
      {
        displayName: 'Body',
        name: 'body',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['sendMessage'] } },
      },
      {
        displayName: 'From',
        name: 'from',
        type: 'string',
        default: 'n8n-worker',
        displayOptions: { show: { operation: ['sendMessage'] } },
      },
      {
        displayName: 'In Reply To',
        name: 'inReplyTo',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['sendMessage'] } },
      },
      // Get Messages
      {
        displayName: 'Agent',
        name: 'agent',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['getMessages'] } },
      },
      {
        displayName: 'Limit',
        name: 'limit',
        type: 'number',
        default: 50,
        displayOptions: { show: { operation: ['getMessages'] } },
      },
      // Skills Announce
      {
        displayName: 'Name',
        name: 'skillName',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['skillsAnnounce'] } },
      },
      {
        displayName: 'Description',
        name: 'skillDescription',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['skillsAnnounce'] } },
      },
      {
        displayName: 'Files (Comma-Separated)',
        name: 'skillFiles',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['skillsAnnounce'] } },
      },
      // Skills List
      {
        displayName: 'Agent',
        name: 'skillsAgent',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['skillsList'] } },
      },
      // Skills Install
      {
        displayName: 'Name',
        name: 'installName',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['skillsInstall'] } },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('meshtermApi');
    const baseUrl = (credentials.meshUrl as string).replace(/\/$/, '');
    const headers = { 'x-mesh-secret': credentials.apiSecret as string };

    for (let i = 0; i < items.length; i++) {
      const operation = this.getNodeParameter('operation', i) as string;
      let options: IRequestOptions;

      if (operation === 'sendMessage') {
        const body: Record<string, string> = {
          from_agent: this.getNodeParameter('from', i) as string,
          to_agent: this.getNodeParameter('to', i) as string,
          body: this.getNodeParameter('body', i) as string,
        };
        const replyTo = this.getNodeParameter('inReplyTo', i) as string;
        if (replyTo) body.reply_to = replyTo;
        options = { method: 'POST', uri: `${baseUrl}/messages`, headers, body, json: true };
      } else if (operation === 'listAgents') {
        options = { method: 'GET', uri: `${baseUrl}/agents`, headers, json: true };
      } else if (operation === 'getMessages') {
        const agent = this.getNodeParameter('agent', i) as string;
        const limit = this.getNodeParameter('limit', i) as number;
        options = { method: 'GET', uri: `${baseUrl}/messages/${agent}?unread=true&limit=${limit}`, headers, json: true };
      } else if (operation === 'skillsAnnounce') {
        const files = (this.getNodeParameter('skillFiles', i) as string).split(',').map(f => f.trim()).filter(Boolean);
        options = {
          method: 'POST', uri: `${baseUrl}/skills`, headers, json: true,
          body: {
            name: this.getNodeParameter('skillName', i),
            description: this.getNodeParameter('skillDescription', i),
            owner_agent: 'n8n-worker',
            files,
            tags: [],
          },
        };
      } else if (operation === 'skillsList') {
        const agent = this.getNodeParameter('skillsAgent', i) as string;
        const qs = agent ? `?agent=${agent}` : '';
        options = { method: 'GET', uri: `${baseUrl}/skills${qs}`, headers, json: true };
      } else {
        // skillsInstall
        const name = this.getNodeParameter('installName', i) as string;
        options = { method: 'GET', uri: `${baseUrl}/skills?q=${name}`, headers, json: true };
      }

      const response = await this.helpers.request(options!);
      returnData.push({ json: typeof response === 'string' ? JSON.parse(response) : response });
    }

    return [returnData];
  }
}
