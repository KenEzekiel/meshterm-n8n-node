import { ICredentialType, INodeProperties } from 'n8n-workflow';

export class MeshtermApi implements ICredentialType {
  name = 'meshtermApi';
  displayName = 'Meshterm API';
  properties: INodeProperties[] = [
    {
      displayName: 'Mesh URL',
      name: 'meshUrl',
      type: 'string',
      default: 'https://mesh.kennezekiel.tech',
    },
    {
      displayName: 'API Secret',
      name: 'apiSecret',
      type: 'string',
      typeOptions: { password: true },
      default: '',
    },
  ];
}
