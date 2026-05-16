"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeshtermApi = void 0;
class MeshtermApi {
    constructor() {
        this.name = 'meshtermApi';
        this.displayName = 'Meshterm API';
        this.properties = [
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
}
exports.MeshtermApi = MeshtermApi;
