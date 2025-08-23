import React from "react";
import type { User } from "@/types/userType";

interface PrivacyProps {
  userData: any;
  setUserData: React.Dispatch<React.SetStateAction<any>>;
  formData: User;
  setFormData: React.Dispatch<React.SetStateAction<User>>;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const Privacy: React.FC<PrivacyProps> = ({
  userData,
  setUserData,
  formData,
  setFormData,
  handleInputChange,
}) => {
  return (
    <div>
      <h2>Privacy Settings</h2>
      <input
        type="text"
        name="fullName"
        value={formData.fullName}
        onChange={handleInputChange}
      />
    </div>
  );
};

export default Privacy;
