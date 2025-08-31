import sendEmail from "../utility/sendEmail.js";
export const sendMail = async (req, res, next) => {
    const to = req.body.to;
    await sendEmail(to, "Salomaleykum", new Date());
    res.json({ message: "Email sent successfully" });
};
