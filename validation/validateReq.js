/**
 * @description prepare validation failed object
 * @param {string} msg 
 * @param {string} subCode 
 * @returns {object} validation failed object
 */
const missingParamPayload = (msg, subCode = 'MISSING_PARAMS', errorCode = 400) => {
    return {
        isValidRequest: false,
        validationPayload: {
            success: false,
            data: {},
            message: msg,
            error: {
                errorCode,
                errorSubCode: subCode,
                errorMessage: msg
            }
        }
    }
}

/**
 * @returns valid request
 */
const validRequest = () => {
    return {
        isValidRequest: true, validationPayload: {}
    };
}

/**
 * @description validates request
 * @param {*} req 
 * @returns {boolean} isValidRequest
 * @returns {object} validationPayload
 */
const validateReq = (req) => {
    const { headers = {}, body = {} } = req;
    const { 'x-app-token': appToken = '', 'x-auth-token': authToken = '' } = headers;
    if (!appToken) {
        return missingParamPayload('App token invalid or expired', 'APP_TOKEN_INVALID_OR_EXPIRED', 115);
    }
    if (!authToken) {
        return missingParamPayload('Auth token invalid or expired', 'INVALID_OR_TOKEN_EXPIRED', 101);
    }
    const {
        action = '', title = '', startDate = '', page = '',
        liveBreakId = '', userId = '', itemName = '', price = '',
        pageSize = '', pageNumber = '', user = {}, objectId,
        chatMessage = '', type = '', arn = '', amount, paymentMethod
    } = body;
    console.log('action ---------------', action);
    console.log('Body ---------------', body);
    if (!action) {
        return missingParamPayload('No Action specified', 'ACTION_REQUIRED');
    }
    switch (action) {
        case 'create_live_break':
            if (!title || !startDate)
                return missingParamPayload('Title and Start Date Required');
            return validRequest();

        case 'update_live_break':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'delete_live_break':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'get_live_breaks':
            if (!pageSize || !pageNumber)
                return missingParamPayload('PageSize and PageNumber Required');
            return validRequest();

        case 'get_saved_user_break':
            if (!userId)
                return missingParamPayload('User ID Required');
            return validRequest();

        case 'create_sale_item':
            if (!liveBreakId || !itemName || !price)
                return missingParamPayload('LiveBreakId, Item Name and Price Required');
            return validRequest();

        case 'get_break_sale_items':
            if (!liveBreakId || !pageSize || !pageNumber)
                return missingParamPayload('LiveBreakId, PageSize and PageNumber Required');
            return validRequest();

        case 'update_sale_item':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'delete_sale_item':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'update_user_webhook':
            const { id } = user || {};
            if (!id)
                return missingParamPayload('UserId Required');
            return validRequest();

        case 'start_live_break':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'stop_live_break':
            if (!liveBreakId)
                return missingParamPayload('LiveBreakId Required');
            return validRequest();

        case 'get_chat_messages':
            if (!liveBreakId || !pageSize || !pageNumber)
                return missingParamPayload('LiveBreakId, PageSize and PageNumber Required');
            return validRequest();

        case 'send_chat_message':
            if (!liveBreakId || !chatMessage)
                return missingParamPayload('LiveBreakId and Chat Message Required');
            return validRequest();

        case 'aws_webhook':
            if (!type || !arn)
                return missingParamPayload('Type and ARN Required');
            return validRequest();

        case 'payment':
            if (!objectId || !amount || !paymentMethod)
                return missingParamPayload('ObjectId, Amount and Payment Method Required');
            return validRequest();

        default:
            return validRequest();
    }
}

module.exports = validateReq;
