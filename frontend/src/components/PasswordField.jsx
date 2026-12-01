import { useState } from "react";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import InputField from "./InputField";

export default function PasswordField({ label = "Password", ...props }) {
  const [show, setShow] = useState(false);

  return (
    <InputField
      label={label}
      icon={FiLock}
      type={show ? "text" : "password"}
      rightElement={
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="p-1 text-gray-400 hover:text-gray-600"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      }
      {...props}
    />
  );
}