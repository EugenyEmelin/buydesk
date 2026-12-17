import { ErrorCode } from './error-codes';
export interface ApiErrorContract<Details extends Record<string, unknown> = Record<string, unknown>> {
    code: ErrorCode;
    message: string;
    requestId?: string;
    timestamp: string;
    details?: Details;
}
