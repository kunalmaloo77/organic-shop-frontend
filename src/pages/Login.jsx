import React, { useEffect, useState } from "react";
import Header from "../components/Header/Header";
import Footer from "../components/Footer";
import { useFormik } from "formik";
import { loginSchema, signUpSchema } from "../schemas";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { loginUser, signupUser } from "../features/authSlice";
import { Link, useLocation, useNavigate } from "react-router-dom";
import backendUrl from "../config";

function AuthErrorMessage({ message }) {
  if (!message) return null;
  return <p className="text-red-500 mb-4">{message}</p>;
}

function InputField({
  id,
  name,
  type,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  touched,
  label,
}) {
  return (
    <div className="mb-4">
      <label
        className="block text-gray-700 text-sm font-bold mb-2"
        htmlFor={id}
      >
        {label}
      </label>
      <input
        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-secondary-nature"
        id={id}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        autoComplete="off"
      />
      {error && touched ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : null}
    </div>
  );
}

function AuthButton({ loading, children }) {
  return (
    <button
      disabled={loading}
      className="bg-secondary-nature hover:bg-nature-dark text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-secondary-nature w-full"
      type="submit"
    >
      {loading ? <Loader2 className="animate-spin size-5 mx-auto" /> : children}
    </button>
  );
}

function LoginForm({ formik, loading, message, toggleAuthView }) {
  return (
    <>
      <h2 className="text-2xl mb-6 text-center font-bold">Welcome Back</h2>
      <AuthErrorMessage message={message} />
      <form className="mb-4" onSubmit={formik.handleSubmit}>
        <InputField
          id="loginEmail"
          name="loginEmail"
          type="email"
          placeholder="Enter your email"
          value={formik.values.loginEmail}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.loginEmail}
          touched={formik.touched.loginEmail}
          label="Email"
        />
        <InputField
          id="loginPassword"
          name="loginPassword"
          type="password"
          placeholder="Enter your password"
          value={formik.values.loginPassword}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.loginPassword}
          touched={formik.touched.loginPassword}
          label="Password"
        />
        <div className="flex flex-col gap-2 items-center justify-center">
          <AuthButton loading={loading}>Login</AuthButton>
          <div className="w-full">
            <a
              href={`${backendUrl}/auth/login/federated/google`}
              className="flex w-full justify-center gap-3 border border-gray-300 px-5 py-2 rounded-md shadow-sm hover:bg-gray-100 transition"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="text-sm text-gray-700 font-medium">
                Sign in with Google
              </span>
            </a>
          </div>
        </div>
      </form>
      <div className="flex flex-col items-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{" "}
          <button
            className="text-secondary-nature font-semibold hover:underline"
            onClick={toggleAuthView}
          >
            Sign up here
          </button>
        </p>
        <button>
          <Link
            to="/forgot-password"
            className="text-sm text-gray-600 hover:underline"
          >
            Forgot Password?
          </Link>
        </button>
      </div>
    </>
  );
}

function SignupForm({ formik, loading, message, toggleAuthView }) {
  return (
    <>
      <h2 className="text-2xl mb-6 text-center font-bold">Create an Account</h2>
      <AuthErrorMessage message={message} />
      <form onSubmit={formik.handleSubmit}>
        <InputField
          id="signupName"
          name="name"
          type="text"
          placeholder="Enter your name"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.name}
          touched={formik.touched.name}
          label="Name"
        />
        <InputField
          id="signupEmail"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.email}
          touched={formik.touched.email}
          label="Email"
        />
        <InputField
          id="signupPassword"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.password}
          touched={formik.touched.password}
          label="Password"
        />
        <InputField
          id="confirmPassword"
          name="confirm_password"
          type="password"
          placeholder="Enter your password again"
          value={formik.values.confirm_password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.confirm_password}
          touched={formik.touched.confirm_password}
          label="Confirm Password"
        />
        <div className="flex flex-col gap-2 items-center justify-center">
          <AuthButton loading={loading}>Sign Up</AuthButton>
          <div className="w-full">
            <a
              href={`${backendUrl}/auth/login/federated/google`}
              className="flex w-full justify-center gap-3 border border-gray-300 px-5 py-2 rounded-md shadow-sm hover:bg-gray-100 transition"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="text-sm text-gray-700 font-medium">
                Sign up with Google
              </span>
            </a>
          </div>
        </div>
      </form>
      <p className="text-center mt-4 text-sm text-gray-600">
        Already have an account?{" "}
        <button
          className="text-secondary-nature font-semibold hover:underline"
          onClick={toggleAuthView}
        >
          Login here
        </button>
      </p>
    </>
  );
}
const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const fromState = location.state?.from?.pathname;
  const { user, loading, error } = useSelector((state) => state.auth);
  const [message, setMessage] = useState("");
  const [isLoginView, setIsLoginView] = useState(true);

  useEffect(() => {
    if (user) {
      let target = "/";
      try {
        const stored = localStorage.getItem("post_login_redirect");
        target = fromState || stored || "/";
        if (stored) localStorage.removeItem("post_login_redirect");
      } catch (e) {
        // fall back silently
        target = fromState || "/";
      }
      navigate(target, { replace: true });
    }
  }, [user, fromState, navigate]);

  useEffect(() => {
    if (error) {
      setMessage(error);
    }
  }, [error]);

  useEffect(() => {
    /* Wait for Google script to load */
    if (window.google) {
      window.google.accounts.id.renderButton(
        document.getElementById("googleSignInDiv"),
        {
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "signin_with",
          logo_alignment: "left",
        }
      );
    }
  }, []);

  const formik_login = useFormik({
    initialValues: {
      loginEmail: "",
      loginPassword: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values, action) => {
      try {
        await dispatch(loginUser(values)).unwrap();
        action.resetForm();
      } catch (error) {
        const errorMessage = error?.message || error || "Login failed";
        setMessage(errorMessage);
      }
    },
  });

  const formik_signup = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
    validationSchema: signUpSchema,
    onSubmit: async (values, action) => {
      try {
        await dispatch(signupUser(values)).unwrap();
        action.resetForm();
      } catch (error) {
        setMessage(error);
      }
    },
  });

  const toggleAuthView = () => {
    setIsLoginView(!isLoginView);
    setMessage("");
  };

  return (
    <>
      <Header />
      {loading ? (
        <div className="h-screen flex items-center justify-center bg-content-background">
          <Loader2 className="animate-spin size-6 text-muted-foreground" />
        </div>
      ) : (
        <div className="h-[calc(100vh_-_85px)] bg-content-background flex flex-col justify-center">
          <div className="flex flex-col justify-center items-center px-4">
            <div className="w-full max-w-md p-6 shadow-md rounded-lg bg-white">
              {isLoginView ? (
                <LoginForm
                  formik={formik_login}
                  loading={loading}
                  message={message}
                  toggleAuthView={toggleAuthView}
                />
              ) : (
                <SignupForm
                  formik={formik_signup}
                  loading={loading}
                  message={message}
                  toggleAuthView={toggleAuthView}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
