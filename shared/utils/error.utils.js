export const errorUtils = {
    toApiContract(params) {
        return {
            code: params.code,
            message: params.message,
            requestId: params.requestId,
            timestamp: new Date().toISOString(),
            ...(params.details ? { details: params.details } : {}),
        };
    }
};
//# sourceMappingURL=error.utils.js.map