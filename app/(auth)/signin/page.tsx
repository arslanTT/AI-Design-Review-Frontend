/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";

import Link from "next/link";
import { AuthIllustration } from "@/components/icons/AuthIllustration";
import { useState } from "react";
import { toast } from "sonner";
const signupSchema = z.object({
  email: z.email({ message: "Email is required" }),
  password: z
    .string()
    .min(8, { message: "Password must be at lease 8 chracters" }),
});
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export default function Signin() {
  const router = useRouter();
  const [loading, setloading] = useState(false);
  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof signupSchema>) {
    try {
      setloading(true);
      const res = await fetch(`${base}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const resData = await res.json();

      if (!res.ok) {
        toast.error(resData.message || "Failed to login try again");
        setloading(false);
        return;
      } else {
        toast.success(resData.message || "Login successfully");
        router.push("/");
      }
    } catch (error) {
      toast.error("Failed to login try again");
      setloading(false);
      return;
    }
  }

  return (
    <div className="px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 mt-20 md:grid-cols-2 gap-10 items-center">
        <div className="hidden  md:flex items-center justify-end">
          <AuthIllustration
            className="w-full max-w-md h-auto opacity-90 dark:opacity-80 animate-fade-slide-in
    motion-reduce:animate-none"
          />
        </div>
        <div className="flex  md:justify-baseline">
          <Card className="w-full animate-fade-slide-in motion-reduce:animate-none max-w-md">
            <CardHeader className="text-3xl capitalize text-center">
              Login into your account
            </CardHeader>
            <CardContent>
              <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
                <FieldGroup>
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="form-rhf-demo-email">
                          Email
                        </FieldLabel>
                        <Input
                          {...field}
                          id="form-rhf-demo-email"
                          aria-invalid={fieldState.invalid}
                          autoComplete="off"
                          placeholder="Enter Your Email Address"
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="form-rhf-demo-password">
                          Password
                        </FieldLabel>
                        <Input
                          {...field}
                          type="password"
                          id="form-rhf-demo-password"
                          aria-invalid={fieldState.invalid}
                          autoComplete="off"
                          placeholder="Enter Your Password"
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </FieldGroup>
              </form>
            </CardContent>
            <CardFooter>
              <Field className="flex gap-7" orientation={"horizontal"}>
                <Button type="submit" form="form-rhf-demo">
                  {loading ? "Please wait..." : " Submit"}
                </Button>
                <span>
                  {" "}
                  Dont&apos;t have account{" "}
                  <Link className="text-blue-600 underline" href={"/signup"}>
                    Create Account
                  </Link>
                </span>
              </Field>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
