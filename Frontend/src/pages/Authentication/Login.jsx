import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { loginSchema } from "@/validations/AuthValidation";
import AuthService from "@/services/AuthService";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const [apiError, setApiError] = useState("");

  const initialValues = {
    email: "",
    password: "",
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setApiError("");

      //prepare dto
      const userLoginDTO = {
        email: values.email,
        password: values.password,
      };
      console.log("Login DTO:", userLoginDTO);

      const response = await AuthService.loginUser(userLoginDTO);
      console.log("Login successful:", response.data);

      if (response.data && response.data.token) {
        localStorage.setItem("userId", response.data.userId);
        localStorage.setItem("userName", response.data.userName);

        login({
          token: response.data.token,
          role: response.data.roles,
        });
      } else {
        console.warn("Login successful but no token received");
        alert("Login Successful!");
      }
    } catch (error) {
      console.error("Login error:", error);

      // Handle API error responses
      if (error.response && error.response.data) {
        if (typeof error.response.data === "string") {
          setApiError(error.response.data);
        } else if (error.response.data.message) {
          setApiError(error.response.data.message);
        } else {
          setApiError("Invalid email or password");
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
        <h2 className="text-2xl font-bold mb-6 text-center text-[#7b7fdd]">Login</h2>

        <Formik
          initialValues={initialValues}
          validationSchema={loginSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div>
                <Field
                  type="email"
                  name="email"
                  placeholder="Email"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500"
                />
                <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              <div>
                <Field
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500"
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              {apiError && (
                <div className="bg-red-100 text-red-700 p-3 rounded shadow-sm">{apiError}</div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#7b7fdd] text-white py-3 rounded font-medium hover:bg-[#6a6dca] transition duration-300 shadow-sm disabled:opacity-70"
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </button>
            </Form>
          )}
        </Formik>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?
            <Link to="/signup" className="text-[#7b7fdd] ml-1 hover:underline font-medium">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
