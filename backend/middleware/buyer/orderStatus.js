const orderFlow = {
    'placed': ['accepted', 'cancelled'],
    'accepted': ['packed', 'cancelled'],
    'packed': ['shipped'],
    'shipped': ['delivered'],
    'delivered': [],
    'cancelled': []
};

exports.validateStatusTransition = (currentStatus, newStatus) => {
    if (!orderFlow[currentStatus].includes(newStatus)) {
        throw new Error(`Invalid transition: Cannot move from ${currentStatus} to ${newStatus}`);
    }
    return true;
};