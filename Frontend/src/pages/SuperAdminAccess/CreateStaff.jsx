import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { staffRegisterSchema } from "@/validations/AuthValidation";
import AuthService from "@/services/AuthService";

function CreateStaff() {
  const [apiError, setApiError] = useState("");
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await AuthService.getRoles();
        setRoles(response.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching roles:", error);
        setApiError("Failed to load roles. Please try again later.");
        setIsLoading(false);
      }
    };

    fetchRoles();
  }, []);

  const initialValues = {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    roleName: "",
  };

  const handleSubmit = async (values, { setSubmitting, resetForm, setStatus }) => {
    try {
      setApiError("");

      const selectedRole = roles.find(
        (role) => role.roleName.toString() === values.roleName.toString()
      );

      if (!selectedRole) {
        setApiError("Please select a valid role");
        return;
      }

      const staffRegisterDTO = {
        userName: values.username,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        roleName: selectedRole.roleName,
      };

      const response = await AuthService.registerStaff(staffRegisterDTO);

      console.log("Staff registration successful:", response.data);
      setStatus({ success: "Staff Created Successfully!" });

      setTimeout(() => {
        resetForm();
        navigate("/books");
      }, 2000);
    } catch (error) {
      console.error("Staff registration error:", error);

      if (error.response && error.response.data) {
        if (typeof error.response.data === "string") {
          setApiError(error.response.data);
        } else if (error.response.data.errors) {
          setApiError("Validation failed. Please check your inputs.");
        } else {
          setApiError("Staff registration failed. Please try again.");
        }
      } else {
        setApiError("Network error. Please check your connection.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5]">
        <p className="text-gray-600 text-lg">Loading roles...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-[#7b7fdd]">Create Staff</h2>

        <Formik
          initialValues={initialValues}
          validationSchema={staffRegisterSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, status }) => (
            <Form className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-gray-600 mb-1">
                  Name:
                </label>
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
                <label htmlFor="email" className="block text-gray-600 mb-1">
                  Email:
                </label>
                <Field
                  type="email"
                  id="email"
                  name="email"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500"
                />
                <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              <div>
                <label htmlFor="password" className="block text-gray-600 mb-1">
                  Password:
                </label>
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
                <label htmlFor="confirmPassword" className="block text-gray-600 mb-1">
                  Confirm Password:
                </label>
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

              <div>
                <label htmlFor="roleName" className="block text-gray-600 mb-1">
                  Role:
                </label>
                <Field
                  as="select"
                  id="roleName"
                  name="roleName"
                  className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] text-gray-500"
                >
                  <option value="">Select a role</option>
                  {roles.map((role) => (
                    <option key={role.roleName} value={role.roleName}>
                      {role.roleName}
                    </option>
                  ))}
                </Field>
                <ErrorMessage
                  name="roleName"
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
                {isSubmitting ? "Creating Staff..." : "Create Staff"}
              </button>
            </Form>
          )}
        </Formik>

        <div className="mt-6 text-center">
          <Link to="/books" className="text-[#7b7fdd] hover:underline font-medium">
            Back to Books
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CreateStaff;
