import { errorUtils as backandErrorUtils } from '../common/errors/error.utils.js';
import { errorUtils as sharedErrorUtils } from '@buydesk/shared/utils/error.utils.js';
import { requestUtils } from '../common/http/request.utils.js';
import { paginationUtils } from '@buydesk/shared/pagination/pagination.utils.js';
import { responseUtils } from '../common/http/response.utils.js';
import { ordersUtils } from '../app/orders/orders.utils.js';
import { usersUtils } from '../app/users/users.utils.js';

export const utils = {
  error: {
    ...backandErrorUtils,
    ...sharedErrorUtils,
  },
  request: {
    ...requestUtils,
  },
  response: {
    ...responseUtils,
  },
  pagination: paginationUtils,
  orders: ordersUtils,
  users: usersUtils,
};