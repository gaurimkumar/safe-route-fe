import { useState } from "react";
import { Card, Button, Label } from "flowbite-react";
import { HiShieldCheck } from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/allApi";
import { toast } from "react-toastify";

function Register() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    try {
      const reqBody = {
        userName,
        email,
        phone,
        password,
        confirmPassword,
      };

      const result = await registerUser(reqBody);

      if (result.status === 201) {
        toast.success("Registration successful! Please login.");

        navigate("/login");
      } else {
        toast.error(result.response?.data?.message || "Registration failed");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5F1] flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <div className="text-center mb-7">
          <div className="w-16 h-16 bg-[#173D34] rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <HiShieldCheck className="text-4xl text-white" />
          </div>

          <h1 className="text-3xl font-bold text-[#173D34] mt-4">SafeRoute</h1>

          <p className="text-gray-500 mt-2">Road Safety Management Platform</p>
        </div>

        <Card className="shadow-xl border-0 rounded-2xl p-5">
          <div className="mb-2">
            <h2 className="text-2xl font-bold text-gray-800">Create Account</h2>

            <p className="text-sm text-gray-500 mt-1">
              Join the SafeRoute community and help make roads safer.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="name" value="Full Name" className="mb-2 block" />

              <input
                className="border border-gray-300 w-full rounded-lg p-2"
                id="name"
                placeholder="Enter your full name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div>
              <Label
                htmlFor="email"
                value="Email Address"
                className="mb-2 block"
              />

              <input
                className="border border-gray-300 w-full rounded-lg p-2"
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label
                htmlFor="phone"
                value="Phone Number"
                className="mb-2 block"
              />

              <input
                className="border border-gray-300 w-full rounded-lg p-2"
                id="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div>
              <Label
                htmlFor="password"
                value="Password"
                className="mb-2 block"
              />

              <input
                className="border border-gray-300 w-full rounded-lg p-2"
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <Label
                htmlFor="confirmPassword"
                value="Confirm Password"
                className="mb-2 block"
              />

              <input
                className="border border-gray-300 w-full rounded-lg p-2"
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#26745B] hover:bg-[#173D34] focus:ring-[#26745B]"
            >
              Create Account
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex-1 border-t border-gray-200"></div>
              <span className="text-sm text-gray-400">OR</span>
              <div className="flex-1 border-t border-gray-200"></div>
            </div>

            <Button
              type="button"
              color="light"
              className="w-full border border-gray-300 hover:bg-gray-50"
            >
              <FcGoogle className="text-xl mr-3" />
              Continue with Google
            </Button>
          </form>

          <div className="border-t pt-5 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#26745B] hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </Card>

        <p className="text-center text-xs text-gray-400 mt-6">
          © 2026 SafeRoute. Making roads safer together.
        </p>
      </div>
    </div>
  );
}

export default Register;
