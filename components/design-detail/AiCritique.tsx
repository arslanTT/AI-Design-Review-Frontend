/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import ReactMarkdown from "react-markdown";
import { ScrollArea } from "../ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import {
  Sparkles,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import remarkGfm from "remark-gfm";

interface GeminiResponseProps {
  text: string;
  isLoading?: boolean;
  className?: string;
}

export default function GeminiResponse({
  text,
  isLoading = false,
  className,
}: GeminiResponseProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      toast.success("Critique copied to clipboard!");

      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy text");
    }
  };

  const truncateText = (text: string, maxLength: number = 1000) => {
    if (text.length <= maxLength || isExpanded) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <Card
      className={cn(
        "w-full shadow-xl border-2  hover:border-primary/50",
        className
      )}
    >
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-linear-to-r from-blue-500 to-purple-600">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">
                AI Design Critique
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Powered by Google Gemini AI
              </p>
            </div>
          </div>

          {!isLoading && text && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-8 w-8 p-0"
              title="Copy critique"
            >
              {isCopied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className={cn("w-full", isLoading ? "h-64" : "h-[500px]")}>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                Analyzing your design...
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                This may take a few moments
              </p>
            </div>
          ) : text ? (
            <div className="p-6">
              <div className="prose prose-gray dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1
                        className="text-2xl font-bold mt-6 mb-4 text-gray-900 dark:text-white"
                        {...props}
                      />
                    ),
                    h2: ({ node, ...props }) => (
                      <h2
                        className="text-xl font-bold mt-5 mb-3 text-gray-900 dark:text-white"
                        {...props}
                      />
                    ),
                    h3: ({ node, ...props }) => (
                      <h3
                        className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-white"
                        {...props}
                      />
                    ),
                    p: ({ node, ...props }) => (
                      <p
                        className="mb-4 text-gray-700 dark:text-gray-300 leading-relaxed"
                        {...props}
                      />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul
                        className="list-disc pl-5 mb-4 space-y-2"
                        {...props}
                      />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol
                        className="list-decimal pl-5 mb-4 space-y-2"
                        {...props}
                      />
                    ),
                    li: ({ node, ...props }) => (
                      <li
                        className="text-gray-700 dark:text-gray-300"
                        {...props}
                      />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong
                        className="font-bold text-gray-900 dark:text-white"
                        {...props}
                      />
                    ),
                    em: ({ node, ...props }) => (
                      <em className="italic" {...props} />
                    ),
                    blockquote: ({ node, ...props }) => (
                      <blockquote
                        className="border-l-4 border-blue-500 pl-4 italic my-4 text-gray-600 dark:text-gray-400"
                        {...props}
                      />
                    ),
                    code({ node, className, children, ...props }) {
                      return (
                        <code
                          className="bg-gray-200 dark:bg-gray-800 rounded px-1.5 py-0.5 text-sm"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {truncateText(text)}
                </ReactMarkdown>

                {/* Show More/Less Button */}
                {text.length > 1000 && (
                  <div className="mt-6 pt-4 border-t">
                    <Button
                      variant="ghost"
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="w-full"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="mr-2 h-4 w-4" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="mr-2 h-4 w-4" />
                          Show More
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                No critique available
              </p>
              <p className="text-sm text-muted-foreground mt-2 text-center px-8">
                The AI critique will appear here once generated
              </p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
