import { render } from "@react-email/render";
import React, { useState } from "react";
import ConfirmationEmail from "../../emails/ConfirmationEmail";
import { v4 as uuidv4 } from "uuid";
import Popup from "../Popup";

const InputForm = ({ btnText }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false); // Track submission state
  const [success, setSuccess] = useState(false);
  const [isPopupDisplayed, setIsPopupDisplayed] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "full-name") {
      setFullName(value);
    } else if (name === "email") {
      setEmail(value);
    }
  };

  const handleOpenPopup = () => setIsPopupDisplayed(true);
  const handleClosePopup = () => setIsPopupDisplayed(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true); // Set button to disabled state
    const formData = new FormData(event.currentTarget);
    const { email } = Object.fromEntries(formData);
    const id = uuidv4();
    console.log(id);

    try {
      const finalHtml = await render(
        <ConfirmationEmail userFirstname={fullName as string} />
      );

      const finalText = await render(
        <ConfirmationEmail userFirstname={fullName as string} />,
        { plainText: true }
      );

      const res = await fetch("/api/addEmail.json", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          fullName,
          email,
        }),
      });

      const { success, data, message } = await res.json();
      if (success) {
        console.log("Added to db, sending email...");

        // Send Email
        try {
          const res = await fetch("/api/sendEmail.json", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "adir@adiravraham.com",
              to: email,
              subject: `Hi ${fullName}!`,
              html: finalHtml,
              text: finalText,
            }),
          });
          if (!res.ok) throw new Error("Confirmation email failed");
          const data = await res.json();
          console.log(data);

          console.log("Success, email sent");
          // **Conditional Popup Display**
          setSuccess(true);
          setIsPopupDisplayed(true);
        } catch (e) {
          console.error(e);
          // Provide an error message (optional)
          setSuccess(false);
          setIsPopupDisplayed(true);
        }
      } else {
        throw new Error(message);
      }
    } catch (e) {
      if (e instanceof Error) {
        setSuccess(false);
        setIsPopupDisplayed(true);
      }
      console.error(e);
    } finally {
      setIsSubmitting(false); // Reset button state after processing
      setFullName("");
      setEmail("");
    }
  };

  return (
    <div>
      <form
        className="px-6 flex flex-col justify-center gap-6 lg:max-w-96"
        onSubmit={handleSubmit}
      >
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">
            First Name
          </label>
          <input
            className="p-3 w-full text-lg border border-solid border-blue-700 rounded-sm placeholder:text-neutral-700 focus:outline-blue-700"
            id="full-name"
            type="text"
            placeholder="First Name"
            name="full-name"
            required
            value={fullName}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email Adress
          </label>
          <input
            className="p-3 w-full text-lg border border-solid border-blue-700 rounded-sm placeholder:text-neutral-700 focus:outline-blue-700"
            id="email"
            type="email"
            placeholder="Your Email Address"
            name="email"
            required
            value={email}
            onChange={handleChange}
          />
        </div>

        <button
          type="submit"
          className={`p-3 mt-3 w-full text-xl bg-blue-600 text-white border border-solid border-blue-600 transition-all duration-300 rounded-sm lg:mt-0 lg:self-end hover:bg-blue-700 ${
            isSubmitting ? "disabled opacity-50 cursor-not-allowed" : ""
          }`} // Apply disable styles conditionally
        >
          {isSubmitting ? "Sending..." : btnText}
        </button>
      </form>

      {isPopupDisplayed && (
        <Popup onClose={() => handleClosePopup()} success={success} />
      )}
    </div>
  );
};

export default InputForm;
