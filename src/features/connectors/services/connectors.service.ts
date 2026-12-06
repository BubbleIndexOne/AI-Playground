import { connectorsApi } from '../../../api/connectors.api';
import {
  ConnectorCredentials,
  ConnectorMetadata,
  ConnectorTestResponse,
} from '../../../api/types/connectors.types';

export const connectorsService = {
  list(): Promise<ConnectorMetadata[]> {
    return connectorsApi.list();
  },

  getByType(type: string): Promise<ConnectorMetadata> {
    return connectorsApi.getByType(type);
  },

  save(
    type: string,
    credentials: ConnectorCredentials,
    verify: boolean
  ): Promise<ConnectorMetadata> {
    return connectorsApi.save(type, credentials, verify);
  },

  test(
    type: string,
    credentials?: ConnectorCredentials
  ): Promise<ConnectorTestResponse> {
    return connectorsApi.test(type, credentials);
  },

  delete(type: string): Promise<unknown> {
    return connectorsApi.delete(type);
  },
};
