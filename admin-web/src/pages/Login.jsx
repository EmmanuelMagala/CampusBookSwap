import { useEffect, useState } from "react";
import { useSignIn, useUser, useClerk } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

const PASSWORD_STRATEGY_ERROR =
  "The verification strategy is not valid for this account";

const resolveRole = (currentUser) => {
  const role = currentUser?.publicMetadata?.role;

  return typeof role === "string" ? role.trim().toLowerCase() : null;
};

const getClerkErrorMessage = (error, fallbackMessage) => {
  const rawMessage =
    error?.errors?.[0]?.longMessage ??
    error?.errors?.[0]?.message ??
    error?.message ??
    fallbackMessage;

  return rawMessage.includes(PASSWORD_STRATEGY_ERROR)
    ? "Password sign in is not enabled for this Clerk instance or account. Enable email and password in Clerk, or use Continue with Google."
    : rawMessage;
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsClientTrust, setNeedsClientTrust] = useState(false);

  const { signIn, setActive, isLoaded } = useSignIn();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const resolvedRole = resolveRole(user);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || resolvedRole !== "admin") {
      return;
    }

    navigate("/admin", { replace: true });
  }, [isLoaded, isSignedIn, navigate, resolvedRole]);

  const finalizeCompletedSignIn = async (attempt) => {
    if (typeof signIn?.finalize === "function") {
      await signIn.finalize();
      return;
    }

    const sessionId = attempt?.createdSessionId ?? signIn?.createdSessionId;

    if (!sessionId) {
      throw new Error("Clerk did not return a session for this sign-in.");
    }

    await setActive({ session: sessionId });
  };

  const beginClientTrustVerification = async () => {
    if (typeof signIn?.mfa?.sendEmailCode !== "function") {
      setError(
        "This sign-in requires Clerk email verification for this browser, but the current SDK cannot start that step.",
      );
      return;
    }

    await signIn.mfa.sendEmailCode();
    setNeedsClientTrust(true);
    setVerificationCode("");
    setNotice(
      "We sent a verification code to your email. Enter it below to finish login.",
    );
  };

  const handleIncompletePasswordSignIn = async (attempt) => {
    const status = attempt?.status ?? signIn?.status;

    if (status === "complete") {
      await finalizeCompletedSignIn(attempt);
      navigate("/admin", { replace: true });
      return;
    }

    if (status === "needs_client_trust") {
      await beginClientTrustVerification();
      return;
    }

    if (status === "needs_second_factor") {
      setError(
        "This account requires a second authentication factor. This admin page currently supports Clerk email-code trust verification only.",
      );
      return;
    }

    setError(
      `Login could not be completed. Clerk returned status: ${status || "unknown"}.`,
    );
  };

  const handleGoogleLogin = async () => {
    if (!isLoaded) {
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
    setNeedsClientTrust(false);
    setVerificationCode("");

    try {
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/admin",
      });
    } catch (err) {
      setError(
        getClerkErrorMessage(err, "Google sign in could not be started."),
      );
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!isLoaded) {
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
    setNeedsClientTrust(false);
    setVerificationCode("");

    try {
      if (typeof signIn?.password === "function") {
        const passwordResult = await signIn.password({
          emailAddress: email.trim(),
          password,
        });

        if (passwordResult?.error) {
          throw passwordResult.error;
        }

        await handleIncompletePasswordSignIn(passwordResult);
        return;
      }

      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      await handleIncompletePasswordSignIn(result);
    } catch (err) {
      setError(getClerkErrorMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyClientTrust = async (e) => {
    e.preventDefault();

    if (!verificationCode.trim()) {
      setError("Enter the verification code that Clerk emailed to you.");
      return;
    }

    if (typeof signIn?.mfa?.verifyEmailCode !== "function") {
      setError(
        "The current Clerk SDK cannot verify the email code for this sign-in.",
      );
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      await signIn.mfa.verifyEmailCode({
        code: verificationCode.trim(),
      });

      await handleIncompletePasswordSignIn();
    } catch (err) {
      setError(
        getClerkErrorMessage(
          err,
          "The verification code is invalid or expired.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerificationCode = async () => {
    if (typeof signIn?.mfa?.sendEmailCode !== "function") {
      setError(
        "The current Clerk SDK cannot resend the email code for this sign-in.",
      );
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      await signIn.mfa.sendEmailCode();
      setNotice("A new verification code has been sent to your email.");
    } catch (err) {
      setError(
        getClerkErrorMessage(err, "Could not resend the verification code."),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = async () => {
    setNeedsClientTrust(false);
    setVerificationCode("");
    setError("");
    setNotice("");

    if (typeof signIn?.reset === "function") {
      await signIn.reset();
    }
  };

  if (isSignedIn && resolvedRole !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="p-8 bg-white rounded shadow w-96 text-center">
          <h2 className="mb-3 text-xl font-bold text-gray-800">
            Wrong Account
          </h2>
          <p className="mb-5 text-gray-600 text-sm">
            You are signed in as{" "}
            <strong>{user?.emailAddresses?.[0]?.emailAddress}</strong>
            <br />
            This account does not have admin access.
          </p>
          <button
            onClick={() => signOut()}
            className="w-full p-2 text-white bg-orange-500 rounded hover:bg-orange-600"
          >
            Sign Out and Try a Different Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <form onSubmit={handleLogin} className="p-8 bg-white rounded shadow w-96">
        <h2 className="mb-4 text-2xl font-bold">Admin Login</h2>

        {error && <p className="mb-3 text-red-500">{error}</p>}
        {notice && <p className="mb-3 text-sm text-blue-600">{notice}</p>}

        {needsClientTrust && (
          <p className="mb-3 text-sm text-gray-600">
            Clerk requires one email verification step before this browser can
            finish password sign-in.
          </p>
        )}

        <input
          className="w-full p-2 mb-3 border rounded"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full p-2 mb-3 border rounded"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {needsClientTrust && (
          <>
            <input
              className="w-full p-2 mb-3 border rounded"
              placeholder="Verification code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
            />

            <button
              type="button"
              onClick={handleVerifyClientTrust}
              disabled={loading || !isLoaded}
              className="w-full p-2 mb-3 text-white bg-emerald-600 rounded hover:bg-emerald-700"
            >
              {loading ? "Verifying..." : "Verify Email Code"}
            </button>

            <div className="flex gap-3 mb-4">
              <button
                type="button"
                onClick={handleResendVerificationCode}
                disabled={loading || !isLoaded}
                className="flex-1 p-2 text-gray-800 bg-white border rounded hover:bg-gray-50"
              >
                Resend Code
              </button>
              <button
                type="button"
                onClick={handleStartOver}
                disabled={loading || !isLoaded}
                className="flex-1 p-2 text-gray-800 bg-white border rounded hover:bg-gray-50"
              >
                Start Over
              </button>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading || !isLoaded}
          className="w-full p-2 text-white bg-blue-600 rounded hover:bg-blue-700"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
              Signing in...
            </span>
          ) : (
            "Login"
          )}
        </button>

        <div className="my-4 border-t" />

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || !isLoaded || needsClientTrust}
          className="w-full p-2 text-gray-800 bg-white border rounded hover:bg-gray-50"
        >
          Continue with Google
        </button>
      </form>
    </div>
  );
}
