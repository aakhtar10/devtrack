import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { register as registerRequest } from "../api/auth.api";

import { registerSchema } from "../schemas/auth.schema";
import type { RegisterFormValues } from "../schemas/auth.schema";

import type { ApiErrorResponse } from "@/types/api.types";

export function RegisterForm() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      await registerRequest({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      toast.success("Account created successfully");

      navigate("/login", {
        replace: true,
      });
    } catch (error: unknown) {
      let message = "Registration failed. Please try again.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status === 409) {
          message = "An account with this email already exists.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      setError("root", {
        message,
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {/* Full name */}
      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>

        <Input
          id="name"
          type="text"
          placeholder="John Doe"
          autoComplete="name"
          disabled={isSubmitting}
          aria-invalid={!!errors.name}
          aria-describedby={
            errors.name ? "name-error" : undefined
          }
          {...register("name")}
        />

        {errors.name && (
          <p
            id="name-error"
            className="text-sm text-destructive"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>

        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          disabled={isSubmitting}
          aria-invalid={!!errors.email}
          aria-describedby={
            errors.email ? "email-error" : undefined
          }
          {...register("email")}
        />

        {errors.email && (
          <p
            id="email-error"
            className="text-sm text-destructive"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>

        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            autoComplete="new-password"
            disabled={isSubmitting}
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password
                ? "password-error"
                : "password-hint"
            }
            className="pr-10"
            {...register("password")}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={
              showPassword
                ? "Hide passwords"
                : "Show passwords"
            }
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>

        {errors.password ? (
          <p
            id="password-error"
            className="text-sm text-destructive"
          >
            {errors.password.message}
          </p>
        ) : (
          <p
            id="password-hint"
            className="text-xs text-muted-foreground"
          >
            Must contain at least 8 characters.
          </p>
        )}
      </div>

      {/* Confirm password */}
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">
          Confirm password
        </Label>

        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          placeholder="Confirm your password"
          autoComplete="new-password"
          disabled={isSubmitting}
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={
            errors.confirmPassword
              ? "confirm-password-error"
              : undefined
          }
          {...register("confirmPassword")}
        />

        {errors.confirmPassword && (
          <p
            id="confirm-password-error"
            className="text-sm text-destructive"
          >
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* API error */}
      {errors.root && (
        <div
          role="alert"
          className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {errors.root.message}
        </div>
      )}

      {/* Submit button */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
      >
        {isSubmitting && (
          <LoaderCircle className="size-4 animate-spin" />
        )}

        {isSubmitting
          ? "Creating account..."
          : "Create account"}
      </Button>
    </form>
  );
}