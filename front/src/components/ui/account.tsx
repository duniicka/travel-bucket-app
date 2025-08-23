import React from "react";
import type { User } from "@/types/userType";

interface AccountProps {
  userData: any;
  formData: User;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const Account: React.FC<AccountProps> = ({ formData, handleInputChange }) => {
  return (
    <div>
      <h2>Account Settings</h2>
      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleInputChange}
      />
    </div>
  );
};

export default Account;
