export declare const ErrorCode: {
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly VALIDATION_FAILED: "VALIDATION_FAILED";
    readonly UNAUTHORIZED: "UNAUTHORIZED";
    readonly FORBIDDEN: "FORBIDDEN";
    readonly ORDER_NOT_FOUND: "ORDER_NOT_FOUND";
    readonly ORDER_INVALID_TRANSITION: "ORDER_INVALID_TRANSITION";
    readonly DIGITAL_GOOD_ACCESS_DENIED: "DIGITAL_GOOD_ACCESS_DENIED";
};
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
