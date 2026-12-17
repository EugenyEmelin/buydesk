import { ErrorCode } from '../errors/error-codes';
import { ApiErrorContract } from '../errors/error.types';
export interface ErrorToApiContractParams {
    code: ErrorCode;
    message: string;
    requestId?: string;
    details?: Record<string, unknown>;
}
export declare const errorUtils: {
    toApiContract(params: ErrorToApiContractParams): ApiErrorContract;
};
