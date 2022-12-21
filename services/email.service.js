const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const getMessage = ({
    email, subject, text, from = 'a@duedilly.co'
}) => {
      return {
        to: email,
        from,
        subject,
        text
      };
}

const sendMail = async (props) => {
    try {
      const res = await sgMail.sendMultiple(getMessage(props));
      return {
        success: true,
        res
      };
    } catch (err) {
      return {
        success: false,
        err
      };
    }
};

module.exports = sendMail;
