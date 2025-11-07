import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { registerUserSchema } from "@/validations/AuthValidation";
import AuthService from "@/services/AuthService";

function Signup() {
  const [apiError, setApiError] = useState("");
  const navigate = useNavigate();

  const initialValues = {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  };

  const handleSubmit = async (values, { setSubmitting, resetForm, setStatus }) => {
    try {
      setApiError("");

      //create dto
      const userRegisterDTO = {
        userName: values.username,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      };

      const response = await AuthService.registerUser(userRegisterDTO);

      console.log("Registration successful:", response.data);
      setStatus({ success: "Sign Up Successful!" });

      setTimeout(() => {
        resetForm();
        navigate("/login");
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);

      if (error.response && error.response.data) {
        if (typeof error.response.data === "string") {
          setApiError(error.response.data);
        } else if (error.response.data.errors) {
          setApiError("Validation failed. Please check your inputs.");
        } else {
          setApiError("Registration failed. Please try again.");
        }
      } else {
        setApiError("Network error. Please check your connection.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-[#7b7fdd]">Sign Up</h2>

        <Formik
          initialValues={initialValues}
          validationSchema={registerUserSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, status }) => (
            <Form className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-gray-600 mb-1">Name:</label>
                <Field 
                  type="text" 
                  id="username" 
                  name="username"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500" 
                />
                <ErrorMessage 
                  name="username" 
                  component="div" 
                  className="text-red-500 text-sm mt-1" 
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-gray-600 mb-1">Email:</label>
                <Field 
                  type="email" 
                  id="email" 
                  name="email"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500" 
                />
                <ErrorMessage 
                  name="email" 
                  component="div" 
                  className="text-red-500 text-sm mt-1" 
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-gray-600 mb-1">Password:</label>
                <Field 
                  type="password" 
                  id="password" 
                  name="password"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500" 
                />
                <ErrorMessage 
                  name="password" 
                  component="div" 
                  className="text-red-500 text-sm mt-1" 
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-gray-600 mb-1">Confirm Password:</label>
                <Field 
                  type="password" 
                  id="confirmPassword" 
                  name="confirmPassword"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500" 
                />
                <ErrorMessage 
                  name="confirmPassword" 
                  component="div" 
                  className="text-red-500 text-sm mt-1" 
                />
              </div>

              {apiError && (
                <div className="bg-red-100 text-red-700 p-3 rounded shadow-sm">
                  {apiError}
                </div>
              )}

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-[#7b7fdd] text-white py-3 rounded font-medium hover:bg-[#6a6dca] transition duration-300 shadow-sm disabled:opacity-70"
              >
                {isSubmitting ? "Signing Up..." : "Sign Up"}
              </button>
            </Form>
          )}
        </Formik>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?
            <Link to="/login" className="text-[#7b7fdd] ml-1 hover:underline font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* Success Message Popup */}
      {status && status.success && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-green-500">
            <div className="bg-green-100 text-green-700 p-4 rounded mb-4">
              <p className="font-medium">{status.success}</p>
            </div>
            <p className="text-gray-600 text-center">Redirecting to login page...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;