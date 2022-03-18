const STRIPE_TEST_KEY = "sk_test_51HDEqSDZO5dpgj2Kt2kjlMl4nD5PVtm7XvL342Gwd3z5VthcoECSH1MRd2GIoMvRClZnGov7UzYpjwL0nlRgr7Sg00qK3Gngrr";
const STRIPE_PRODUCTION_KEY = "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";

const stripe = require('stripe')(STRIPE_PRODUCTION_KEY);

async function getStripeCard(customerId) {
    let cardList = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card'
    });
    return cardList.data[0];
}

async function getStripeCustomer(email) {
    try {
        const customer = await stripe.customers.list( {
            email: email,
            limit: 1
        });
        if(customer.data.length !== 0){
            return customer.data[0].id;
        }
    } catch (e) {
        return (e);
    }
}

async function processPayment(user, saleItem) {
    const customerId = await getStripeCustomer(user.email);
    const card = await getStripeCard(customerId);
    const billingAddress = card.billing_details.address;
    const price = saleItem.get("price");

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: parseInt(price, 10),
            currency: 'usd',
            payment_method_types: ['card'],
            customer: customerId,
            payment_method: card.id,
            confirmation_method: 'automatic',
            confirm: true
        });
        const now = new Date();
        saleItem.set("buyerId", user.username);
        saleItem.set("soldDate", now);
        saleItem.set("paymentId", paymentIntent.id);
        await saleItem.save();
        return {
            status: 'success'
        };
    } catch (err) {
        return {
            status: 'error',
            message: err.message
        };
    }
}

module.exports = processPayment;
