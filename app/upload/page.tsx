/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UploadIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/context/AuthContext";
const designSchema = z.object({
  title: z.string().min(5, { message: "Title should be at least 5 chracters" }),
  description: z
    .string()
    .min(50, { message: "Description must be at lease 50 shracters" })
    .max(500, { message: "Description max limit is 500" }),
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.type.startsWith("image/"), {
      message: "Only Image files are allowed",
    })
    .refine((file) => file.size <= 10 * 1024 * 1024, {
      message: "Maximum 10mb file is allowed",
    }),
});
const sleep = (ms: number | undefined) =>
  new Promise((resolve) => setTimeout(resolve, ms));
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export default function Upload() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const form = useForm<z.infer<typeof designSchema>>({
    resolver: zodResolver(designSchema),
    defaultValues: {
      title: "",
      description: "",
      file: undefined,
    },
  });
  const file = useWatch({
    control: form.control,
    name: "file",
  });
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/signin");
    }
  }, [user, loading, router]);

  async function onSubmit(data: z.infer<typeof designSchema>) {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("myFile", data.file);
      setIsUploading(true);
      await sleep(3000);
      const response = await fetch(`${base}/design/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const result = await response.json();
      console.log(result);
      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }
      toast.success(
        "Design uploaded successfully! AI critique is being generated.",
        {
          position: "top-center",
        }
      );

      router.push(`/design/${result.data._id}`);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload design", {
        position: "top-center",
      });
    } finally {
      setIsUploading(false);
    }
  }
  if (loading) return <p>Loading...</p>;
  if (!user) return null;
  return (
    <div className="flex items-center justify-center p-4">
      <Card className=" w-full max-w-2xl mt-12">
        <CardHeader className="text-center">
          <h1 className="text-4xl font-bold bg-linear-to-r from-purple-600 to-green-600 bg-clip-text text-transparent">
            Share Your Project
          </h1>
          <p className="text-muted-foreground mt-2">
            Upload your design and get AI-powered feedback
          </p>
          {/* Connection status */}
        </CardHeader>
        <CardContent>
          <form id="design-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="space-y-6">
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Title</FieldLabel>{" "}
                    <Input
                      {...field}
                      id="design-form-title"
                      aria-invalid={fieldState.invalid}
                      // autoComplete="off"
                      disabled={isUploading}
                      placeholder="Enter Your Design Title"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Description</FieldLabel>{" "}
                    <Textarea
                      {...field}
                      id="design-form-description"
                      aria-invalid={fieldState.invalid}
                      // className="min-h-[120px] text-lg"
                      // disabled={isUploading}
                      placeholder="Describe your design, what you're looking for feedback on, and any specific questions"
                      className="min-h-[120px] text-lg"
                      disabled={isUploading}
                    />
                    <div>{field.value.length}/500 characters</div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="file"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <input
                      id="file"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        field.onChange(file);
                      }}
                      disabled={isUploading}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <FieldLabel
                htmlFor="file"
                className={cn(
                  "flex flex-col   w-full items-center justify-center gap-2",
                  "rounded-xl border-2 border-dashed p-6 cursor-pointer transition",
                  file
                    ? "border-primary bg-primary/5"
                    : "border-gray-300 hover:border-primary hover:bg-primary/5 dark:border-gray-700",
                  isUploading && "opacity-50 cursor-not-allowed"
                )}
              >
                <UploadIcon className="h-8 w-8 text-blue-600" />
                {file ? (
                  <p className="mt-2 text-sm text-muted-foreground text-center">
                    Selected: {file?.name}
                  </p>
                ) : (
                  <p className="mt-2 text-sm font-medium">
                    Click to upload file
                  </p>
                )}

                <p className="text-xs text-muted-foreground"></p>
              </FieldLabel>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field>
            <Button
              className="w-full h-12 text-lg"
              type="submit"
              form="design-form"
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Design & Get AI Feedback"
              )}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
