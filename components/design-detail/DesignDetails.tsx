/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, DialogTitle, DialogTrigger } from "../ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import Image from "next/image";
import { DialogContent, DialogDescription } from "../ui/dialog";
import { Button } from "../ui/button";
import { Eye, Calendar, User, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DesignCardProps {
  designData: {
    _id: string;
    title: string;
    description: string;
    owner: string | { username: string; _id: string };
    imageDetails: {
      url: string;
      secure_url: string;
      public_id: string;
    };
    status: string;
    createdAt: string;
    updatedAt: string;
  };
  showActions?: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  onError?: (imageUrl: string) => void;
}

export default function DesignCard({
  designData,
  showActions = false,
  onDelete,
  onEdit,
  onError,
}: DesignCardProps) {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const getOwnerName = () => {
    if (typeof designData.owner === "string") {
      return designData.owner;
    }
    return designData.owner?.username || "Unknown";
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm("Are you sure you want to delete this design?")) {
      return;
    }

    try {
      setDeleteLoading(true);
      await onDelete(designData._id);
      toast.success("Design deleted successfully");
    } catch (error) {
      toast.error("Failed to delete design");
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
    if (onError && designData.imageDetails.url) {
      onError(designData.imageDetails.url);
    }
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  return (
    <Card className="overflow-hidden border-2 hover:border-primary/50 transition-all duration-300 group">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-2xl font-bold line-clamp-1">
              {designData.title}
            </CardTitle>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span className="font-medium">@{getOwnerName()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(designData.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Dialog>
          <DialogTrigger asChild>
            <div className="relative cursor-pointer overflow-hidden bg-gray-100 dark:bg-gray-800">
              <AspectRatio ratio={16 / 9}>
                <div className="relative h-full w-full">
                  {imageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-200 dark:bg-gray-700">
                      <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                    </div>
                  )}

                  {imageError ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800">
                      <div className="text-center p-4">
                        <Eye className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Image failed to load
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Click to try viewing
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Image
                      src={designData.imageDetails.url}
                      alt={designData.title}
                      fill
                      className={cn(
                        "object-cover ",
                        imageLoading ? "opacity-0" : "opacity-100"
                      )}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      onLoad={handleImageLoad}
                      onError={handleImageError}
                      priority
                      unoptimized={true}
                    />
                  )}
                </div>
              </AspectRatio>
            </div>
          </DialogTrigger>

          <DialogContent className="max-w-4xl">
            <DialogTitle className="text-2xl">{designData.title}</DialogTitle>
            <DialogDescription className="text-base">
              Full-size preview
            </DialogDescription>

            <AspectRatio
              ratio={16 / 9}
              className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
            >
              {imageError ? (
                <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800">
                  <div className="text-center p-8">
                    <Eye className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                      Full-size image unavailable
                    </p>
                    <a
                      href={designData.imageDetails.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:underline text-sm mt-2 inline-block"
                    >
                      Open original link
                    </a>
                  </div>
                </div>
              ) : (
                <Image
                  src={
                    designData.imageDetails.secure_url ||
                    designData.imageDetails.url
                  }
                  alt={designData.title}
                  fill
                  className="object-contain"
                  sizes="90vw"
                  onError={(e) => {
                    console.error("Failed to load full-size image");
                    setImageError(true);
                  }}
                  unoptimized={true}
                />
              )}
            </AspectRatio>

            <div className="flex justify-between items-center text-sm text-muted-foreground">
              <span>Uploaded: {formatDate(designData.createdAt)}</span>
              <a
                href={designData.imageDetails.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:underline"
              >
                Open original
              </a>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>

      <CardFooter className="flex flex-col gap-4 pt-6">
        <CardDescription className="text-base leading-relaxed">
          {designData.description}
        </CardDescription>

        {showActions && (onDelete || onEdit) && (
          <div className="flex gap-3 w-full pt-4 border-t">
            {onEdit && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onEdit(designData._id)}
              >
                Edit Design
              </Button>
            )}

            {onDelete && (
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Design"
                )}
              </Button>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
