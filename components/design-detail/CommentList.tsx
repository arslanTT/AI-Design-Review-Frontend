/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { User, Send, Loader2, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CommentUser {
  _id: string;
  username: string;
  email?: string;
}

interface Comment {
  _id: string;
  feedback: string;
  user: CommentUser;
  createdAt: string;
  updatedAt: string;
}

interface CommentSectionProps {
  designData: {
    _id: string;
    comments?: Comment[];
  };
  user?: {
    _id: string;
    username: string;
    email?: string;
    avatar?: string;
  };
}
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export default function CommentSection({
  designData,
  user,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(
    designData.comments || []
  );
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designData._id]);

  const fetchComments = async (pageNum = 1, append = false) => {
    try {
      setIsLoading(true);
      const response = await fetch(`${base}/comments/${designData._id}`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }

      const result = await response.json();

      if (result.success) {
        if (append) {
          setComments((prev) => [...prev, ...result.data]);
        } else {
          setComments(result.data);
        }
        setHasMore(result.pagination?.hasMore || false);
        setPage(pageNum);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
      toast.error("Failed to load comments");
    } finally {
      setIsLoading(false);
    }
  };

  const loadMoreComments = () => {
    if (!hasMore || isLoading) return;
    fetchComments(page + 1, true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newComment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    if (!user) {
      toast.error("Please sign in to comment");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(`${base}/comments/${designData._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          feedback: newComment.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to post comment");
      }

      setComments((prev) => [result.data, ...prev]);
      setNewComment("");

      toast.success("Comment posted successfully");
    } catch (error: any) {
      console.error("Error posting comment:", error);
      toast.error(error.message || "Failed to post comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: diffDays >= 365 ? "numeric" : undefined,
    });
  };

  const getInitials = (username: string) => {
    return username
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (userId: string) => {
    const colors = [
      "bg-gradient-to-br from-blue-500 to-blue-600",
      "bg-gradient-to-br from-purple-500 to-purple-600",
      "bg-gradient-to-br from-pink-500 to-pink-600",
      "bg-gradient-to-br from-green-500 to-green-600",
      "bg-gradient-to-br from-orange-500 to-orange-600",
      "bg-gradient-to-br from-red-500 to-red-600",
    ];
    const index = parseInt(userId.slice(-2), 16) % colors.length;
    return colors[index];
  };

  return (
    <div className="w-full px-2 mt-8 ">
      <Card className="border-2 hover:border-primary/50">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            Comments
            <span className="text-sm font-normal text-muted-foreground">
              ({comments.length})
            </span>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="mb-8 ">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col md:flex-row gap-4 items-start"
            >
              <div className="flex-1 w-full">
                <Input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="p-4 text-base h-auto min-h-[60px]"
                  placeholder={
                    user
                      ? "Share your thoughts on this design..."
                      : "Sign in to comment..."
                  }
                  maxLength={500}
                  disabled={!user || isSubmitting}
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {newComment.length}/500 characters
                </div>
              </div>

              <Button
                type="submit"
                disabled={!user || isSubmitting || !newComment.trim()}
                className="md:w-auto w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Comment
                  </>
                )}
              </Button>
            </form>

            {!user && (
              <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                Please sign in to add comments
              </p>
            )}
          </div>

          <div>
            {isLoading && comments.length === 0 ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : comments.length > 0 ? (
              <>
                <ScrollArea className="h-[400px] rounded-md">
                  <div className="space-y-6 pr-4">
                    {comments.map((comment) => (
                      <div key={comment._id} className="group">
                        <div className="flex gap-4">
                          <Avatar className="h-10 w-10 border-2">
                            <AvatarFallback
                              className={cn(
                                "text-white",
                                getAvatarColor(comment.user._id)
                              )}
                            >
                              {getInitials(comment.user.username)}
                            </AvatarFallback>
                          </Avatar>

                          <div className="flex-1">
                            <div className="flex items-baseline justify-between">
                              <div className="flex items-baseline gap-2">
                                <span className="font-bold text-gray-900 dark:text-white">
                                  @{comment.user.username}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatTimeAgo(comment.createdAt)}
                                </span>
                              </div>
                              {user?._id === comment.user._id && (
                                <button className="text-xs text-gray-400 hover:text-gray-600">
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              )}
                            </div>

                            <p className="mt-2 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {comment.feedback}
                            </p>
                          </div>
                        </div>

                        <Separator className="mt-6 group-last:opacity-0" />
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {hasMore && (
                  <div className="text-center mt-6">
                    <Button
                      variant="outline"
                      onClick={loadMoreComments}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        "Load More Comments"
                      )}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <User className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No comments yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
