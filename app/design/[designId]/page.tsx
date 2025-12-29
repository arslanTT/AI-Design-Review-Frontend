/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useAuth } from "@/components/context/AuthContext";
import GeminiResponse from "@/components/design-detail/AiCritique";
import CommentSection from "@/components/design-detail/CommentList";
import DesignCard from "@/components/design-detail/DesignDetails";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";

interface DesignData {
  _id: string;
  title: string;
  description: string;
  likes: number;
  owner: {
    email: string;
    username: string;
    _id: string;
  };
  clientSocketId: string;
  imageDetails: {
    url: string;
    secure_url: string;
    public_id: string;
  };
  status: "Uploaded" | "Processing" | "Completed" | "Failed" | "Error";
  aiCritique?: {
    text: string;
    status: string;
    date: string;
  };
  createdAt: string;
  updatedAt: string;
  comments?: any[]; // Make optional since backend might not populate initially
}
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export default function DesignPage() {
  const { loading: authLoading, user } = useAuth();
  const { designId } = useParams();
  const [designData, setDesignData] = useState<DesignData | null>(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [isGeneratingCritique, setIsGeneratingCritique] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [shouldConnectSocket, setShouldConnectSocket] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (designId) {
      fetchDesignData();
    }
  }, [designId]);

  useEffect(() => {
    if (!designData) return;

    const needsSocket =
      designData.status === "Processing" ||
      designData.status === "Uploaded" ||
      !designData.aiCritique ||
      (designData.aiCritique && designData.aiCritique.status === "Processing");

    setShouldConnectSocket(needsSocket);

    if (!needsSocket && socketRef.current) {
      socketRef.current.disconnect();
      setSocket(null);
    }
  }, [designData]);

  // useEffect(() => {
  //   if (!shouldConnectSocket || !designId) return;

  //   console.log("Setting up Socket.IO connection for design:", designId);

  //   const socketInstance = io(`${base}`, {
  //     withCredentials: true,
  //     transports: ["websocket", "polling"],
  //     reconnection: true,
  //     reconnectionAttempts: 3,
  //     reconnectionDelay: 1000,
  //   });

  //   socketInstance.on("connect", () => {
  //     console.log("Connected to socket:", socketInstance.id);
  //     setSocket(socketInstance);

  //     if (user) {
  //       socketInstance.emit("register-user", user._id);
  //     }

  //     socketInstance.emit("join-design", designId);
  //   });

  //   socketInstance.on("critique:completed", (data) => {
  //     console.log("Critique completed via socket:", data);

  //     if (data.designId === designId) {
  //       toast.success("🎉 AI critique is ready!", {
  //         position: "top-center",
  //       });

  //       setDesignData((prev) =>
  //         prev
  //           ? {
  //               ...prev,
  //               aiCritique: {
  //                 text: data.critique,
  //                 status: "Completed",
  //                 date: new Date().toISOString(),
  //               },
  //               status: "Completed",
  //             }
  //           : null
  //       );

  //       setIsGeneratingCritique(false);
  //       setLastUpdated(new Date().toLocaleTimeString());

  //       fetchDesignData();

  //       setTimeout(() => {
  //         if (socketInstance.connected) {
  //           socketInstance.disconnect();
  //           setSocket(null);
  //         }
  //       }, 5000);
  //     }
  //   });

  //   socketInstance.on("critique:failed", (data) => {
  //     console.error("Critique failed via socket:", data);

  //     if (data.designId === designId) {
  //       toast.error("❌ Failed to generate AI critique", {
  //         position: "top-center",
  //       });

  //       setDesignData((prev) =>
  //         prev
  //           ? {
  //               ...prev,
  //               status: "Failed",
  //             }
  //           : null
  //       );

  //       setIsGeneratingCritique(false);
  //     }
  //   });

  //   socketInstance.on("design:processing", (data) => {
  //     console.log("Design processing update:", data);
  //     if (data.designId === designId) {
  //       setDesignData((prev) =>
  //         prev
  //           ? {
  //               ...prev,
  //               status: "Processing",
  //             }
  //           : null
  //       );
  //       setIsGeneratingCritique(true);
  //     }
  //   });

  //   socketInstance.on("disconnect", (reason) => {
  //     console.log("Socket disconnected:", reason);
  //     setSocket(null);
  //   });

  //   socketInstance.on("connect_error", (error) => {
  //     console.error("Socket connection error:", error);
  //     if (shouldConnectSocket) {
  //       toast.error("Connection issue. Updates may be delayed.", {
  //         position: "top-center",
  //       });
  //     }
  //   });

  //   socketRef.current = socketInstance;

  //   return () => {
  //     if (socketRef.current && socketRef.current.connected) {
  //       console.log("Cleaning up socket connection");
  //       socketRef.current.disconnect();
  //     }
  //   };
  // }, [shouldConnectSocket, designId, user]);

  useEffect(() => {
    // Only connect if the design is actually being processed
    if (!shouldConnectSocket || !designId) return;

    const socketInstance = io(`${base}`, {
      withCredentials: true,
      transports: ["websocket"],
      reconnection: true,
    });

    socketInstance.on("connect", () => {
      console.log("Connected to updates for design:", designId);
      setSocket(socketInstance);

      // JOIN the room named after this design's ID
      socketInstance.emit("join-design", designId);
    });

    socketInstance.on("critique:completed", (data) => {
      // Check if the update is for THIS design
      if (data.designId === designId) {
        toast.success("🎉 AI critique is ready!");
        setDesignData((prev) =>
          prev
            ? {
                ...prev,
                aiCritique: {
                  text: data.critique,
                  status: "Completed",
                  date: new Date().toISOString(),
                },
                status: "Completed",
              }
            : null
        );

        setIsGeneratingCritique(false);

        // Close socket after a delay since we are done
        setTimeout(() => socketInstance.disconnect(), 5000);
      }
    });

    socketInstance.on("critique:failed", (data) => {
      if (data.designId === designId) {
        toast.error("❌ AI critique failed.");
        setIsGeneratingCritique(false);
      }
    });

    socketRef.current = socketInstance;

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [shouldConnectSocket, designId]);
  async function fetchDesignData() {
    try {
      setLoading(true);
      const response = await fetch(`${base}/design/find/${designId}`, {
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Design not found");
        }
        throw new Error(`Failed to fetch design: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success && result.data) {
        setDesignData(result.data);
      } else if (result._id) {
        setDesignData(result);
      } else {
        throw new Error(result.message || "Failed to load design");
      }

      const currentDesign = result.data || result;
      const isProcessing =
        currentDesign.status === "Processing" ||
        currentDesign.status === "Uploaded" ||
        (currentDesign.aiCritique &&
          currentDesign.aiCritique.status === "Processing");

      setIsGeneratingCritique(isProcessing);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error: any) {
      console.error("Error fetching design:", error);
      toast.error(error.message || "Failed to load design", {
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  }

  const handleRetryCritique = async () => {
    if (!designId || !user) {
      toast.error("Please sign in to retry critique");
      return;
    }

    try {
      setIsGeneratingCritique(true);

      const response = await fetch(
        `${base}/design/${designId}/retry-critique`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to retry critique");
      }

      toast.success("🔄 AI critique generation restarted", {
        position: "top-center",
      });

      setDesignData((prev) =>
        prev
          ? {
              ...prev,
              status: "Processing",
            }
          : null
      );

      setLastUpdated(new Date().toLocaleTimeString());

      setShouldConnectSocket(true);
    } catch (error: any) {
      console.error("Error retrying critique:", error);
      toast.error(error.message || "Failed to retry critique generation", {
        position: "top-center",
      });
      setIsGeneratingCritique(false);
    }
  };

  const refreshDesignData = () => {
    fetchDesignData();
  };

  const handleDeleteDesign = async () => {
    if (!designId || !user) {
      toast.error("Please sign in to delete design");
      return;
    }

    if (
      !confirm(
        "Are you sure you want to delete this design? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${base}/design/${designId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete design");
      }

      toast.success("🗑️ Design deleted successfully");
      window.location.href = "/";
    } catch (error: any) {
      console.error("Error deleting design:", error);
      toast.error(error.message || "Failed to delete design", {
        position: "top-center",
      });
    }
  };

  const handleImageError = (imageUrl: string) => {
    console.error("Failed to load image:", imageUrl);
    setImageErrors((prev) => ({ ...prev, [imageUrl]: true }));
  };

  const isOwner =
    user &&
    designData &&
    (typeof designData.owner === "string"
      ? designData.owner === user._id
      : designData.owner._id === user._id);

  const showSocketStatus = shouldConnectSocket || (socket && socket.connected);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
          <p className="mt-4 text-lg font-medium">Loading design...</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please wait while we fetch your design
          </p>
        </div>
      </div>
    );
  }

  if (!designData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-base">
            Design not found. It may have been deleted or you don&apos;t have
            permission to view it.
          </AlertDescription>
          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={() => (window.location.href = "/")}
          >
            Go to Home
          </Button>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                {designData.title}
              </h1>
              <div className="flex items-center flex-wrap gap-2 md:gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <span className="font-medium">Uploaded:</span>
                  {new Date(designData.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                {lastUpdated && (
                  <span className="flex items-center gap-1">
                    <span className="font-medium">Updated:</span> {lastUpdated}
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshDesignData}
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Refresh
                  </button>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    (window.location.href = `/design/${designId}/edit`)
                  }
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteDesign}
                >
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>

        {showSocketStatus && (
          <Card className="mb-6 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-3 w-3 rounded-full ${
                    socket?.connected
                      ? "bg-green-500 animate-pulse"
                      : "bg-yellow-500"
                  }`}
                />
                <div>
                  <span className="font-medium">
                    {socket?.connected
                      ? "Real-time updates active"
                      : "Waiting for updates..."}
                  </span>
                  {socket?.connected && (
                    <span className="text-xs text-muted-foreground ml-2">
                      (Socket ID: {socket.id?.slice(0, 8)}...)
                    </span>
                  )}
                </div>
              </div>

              {designData.status === "Processing" && (
                <div className="flex items-center gap-2 text-blue-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Generating critique...</span>
                </div>
              )}
            </div>

            {socket?.connected && !shouldConnectSocket && (
              <div className="mt-2 text-sm text-muted-foreground">
                ✓ Real-time updates complete. Connection will close
                automatically.
              </div>
            )}
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <DesignCard
              designData={designData}
              showActions={!!isOwner}
              onDelete={isOwner ? handleDeleteDesign : undefined}
              onError={handleImageError}
            />

            <CommentSection designData={designData} user={user || undefined} />
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              <Card className="p-4 border hover:border-primary/50">
                <h2 className="text-lg font-bold mb-3">About AI Critique</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This critique is generated by Google&apos;s Gemini AI. It
                  analyzes your design&apos;s composition, color scheme,
                  typography, and provides actionable feedback.
                </p>
                {showSocketStatus && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                    ⚡ Real-time updates enabled for this design
                  </p>
                )}
              </Card>

              {designData.aiCritique ? (
                <GeminiResponse
                  text={designData.aiCritique.text}
                  isLoading={isGeneratingCritique}
                />
              ) : (
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">AI Critique</h2>
                  <div className="text-center py-8">
                    {isGeneratingCritique ? (
                      <>
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
                        <p className="font-medium text-gray-900 dark:text-white">
                          Generating AI feedback...
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          Analyzing your design for composition, colors, and
                          layout
                        </p>
                        {showSocketStatus && (
                          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                            You&apos;ll be notified when it&apos;s ready
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                        <p className="font-medium text-gray-900 dark:text-white">
                          No critique generated yet
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          {designData.status === "Uploaded"
                            ? "Critique will start generating shortly..."
                            : "AI critique will appear here once generated"}
                        </p>
                        {designData.status === "Failed" && user && (
                          <Button
                            onClick={handleRetryCritique}
                            className="mt-4"
                            variant="outline"
                          >
                            Generate Critique
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
