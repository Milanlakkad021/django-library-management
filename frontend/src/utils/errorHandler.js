export const getErrorMessage = (err) => {

    if (!err.response) {
        return err.message || 'Unable to connect to server'
    }

    const { data, status } = err.response

    if (status >= 500) {
        return 'Server error. Please try again later.'
    }

    if (typeof data === 'string') {
        return data
    }

    if (data?.detail) {
        return data.detail
    }

    if (data?.error) {
        return data.error
    }

    if (data && typeof data === 'object') {
        return Object.entries(data)
            .map(([field, messages]) =>
                `${field}: ${[].concat(messages).join(', ')}`
            )
            .join(' | ')
    }

    return 'Something went wrong'
}