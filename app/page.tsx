/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Image from "next/image";
import {
  Heart,
  Clock,
  User,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  RefreshCw,
} from "lucide-react";
import img from "@/public/designview.jpg";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type IDesign = {
  _id: string;
  title: string;
  owner: {
    _id: string;
    username: string;
  };
  likes: number;
  createdAt: string;
  imageDetails: {
    asset_id: string;
    public_id: string;
    url: string;
  };
  status?: "Processing" | "Completed" | "Failed" | "Error";
};

type SortOption = {
  value: string;
  label: string;
  icon: any;
  description: string;
};

const sortOptions: SortOption[] = [
  {
    value: "-_id",
    label: "Newest First",
    icon: TrendingDown,
    description: "Most recently uploaded",
  },
  {
    value: "_id",
    label: "Oldest First",
    icon: TrendingUp,
    description: "Oldest designs first",
  },
  {
    value: "-likes",
    label: "Most Popular",
    icon: Heart,
    description: "Highest liked designs",
  },
  {
    value: "likes",
    label: "Least Popular",
    icon: Heart,
    description: "Lowest liked designs",
  },
];

type ViewMode = "grid" | "list";

function timeAgo(date: string) {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const diff = Date.now() - new Date(date).getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  const weeks = Math.floor(diff / (86400000 * 7));
  const months = Math.floor(diff / (86400000 * 30));
  const years = Math.floor(diff / (86400000 * 365));

  if (minutes < 60) return rtf.format(-minutes, "minute");
  if (hours < 24) return rtf.format(-hours, "hour");
  if (days < 7) return rtf.format(-days, "day");
  if (weeks < 4) return rtf.format(-weeks, "week");
  if (months < 12) return rtf.format(-months, "month");
  return rtf.format(-years, "year");
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export default function Home() {
  console.log("BACKEND URL:", process.env.NEXT_PUBLIC_BACKEND_URL);
  const router = useRouter();
  const [fetchedDesignData, setFetchedDesignData] = useState<IDesign[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedSort, setSelectedSort] = useState<string>("-_id");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const observerRef = useRef<null | HTMLDivElement>(null);
  const observerRef2 = useRef<IntersectionObserver | HTMLDivElement>(null);

  const fetchDesigns = useCallback(
    async (sort = selectedSort, reset = false) => {
      if ((!hasMore && !reset) || loading) return;

      const currentPage = reset ? 1 : page;
      setLoading(true);
      if (reset) setInitialLoading(true);

      try {
        const res = await fetch(
          `${base}/design?sort=${sort}&page=${currentPage}`,
          {
            cache: "no-store",
            credentials: "include",
          }
        );

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const json = await res.json();

        if (reset) {
          setFetchedDesignData(json.data);
          setPage(2);
        } else {
          setFetchedDesignData((prev) => [...prev, ...json.data]);
          setPage((prev) => prev + 1);
        }

        setHasMore(json.pagination.hasMore);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
        setInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [hasMore, loading, page, selectedSort]
  );

  useEffect(() => {
    fetchDesigns(selectedSort, true);
  }, []);

  useEffect(() => {
    fetchDesigns(selectedSort, true);
  }, [selectedSort]);

  useEffect(() => {
    if (!observerRef.current || loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !loading) {
          fetchDesigns();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "200px",
      }
    );

    const currentRef = observerRef.current;
    observer.observe(currentRef);

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [loading, hasMore, fetchDesigns]);

  const handleSortChange = (value: string) => {
    setSelectedSort(value);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchDesigns(selectedSort, true);
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const handleDesignClick = (designId: string) => {
    router.push(`/design/${designId}`);
  };

  const renderSkeletons = () => {
    return Array.from({ length: 6 }).map((_, index) => (
      <Card key={index} className="overflow-hidden">
        <CardHeader className="pb-3">
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-48 w-full" />
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-10" />
          </div>
          <Skeleton className="h-3 w-16" />
        </CardContent>
      </Card>
    ));
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Select value={selectedSort} onValueChange={handleSortChange}>
                <SelectTrigger className="w-auto">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Sort by" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <div>
                            <div>{option.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {option.description}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="h-9 w-9"
              >
                <RefreshCw
                  className={cn("h-4 w-4", isRefreshing && "animate-spin")}
                />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <span className="text-sm text-muted-foreground">Sorted by:</span>
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-sm">
              {sortOptions.find((opt) => opt.value === selectedSort)?.label}
            </div>
            <span className="text-sm text-muted-foreground">
              • {fetchedDesignData.length} designs
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {initialLoading ? (
          <div
            className={cn(
              "grid gap-6",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                : "grid-cols-1"
            )}
          >
            {renderSkeletons()}
          </div>
        ) : fetchedDesignData.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <Heart className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No designs found</h3>
            <p className="text-muted-foreground mb-6">
              Be the first to upload a design and get AI feedback!
            </p>
            <Button onClick={() => router.push("/upload")}>
              Upload Your First Design
            </Button>
          </div>
        ) : (
          <>
            <div
              className={cn(
                "grid gap-6",
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1"
              )}
            >
              {fetchedDesignData.map((design) => (
                <Card
                  key={design._id}
                  className={cn(
                    "group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] border-2 hover:border-primary/50 overflow-hidden",
                    viewMode === "list" && "flex"
                  )}
                  onClick={() => handleDesignClick(design._id)}
                >
                  <div
                    className={cn(
                      "relative bg-gray-100 dark:bg-gray-800",
                      viewMode === "list" ? "w-1/3" : "w-full"
                    )}
                  >
                    <AspectRatio ratio={viewMode === "list" ? 1 : 16 / 9}>
                      <div className="relative h-full w-full">
                        {design.status && (
                          <div
                            className={cn(
                              "absolute top-2 left-2 z-10 px-2 py-1 rounded-full text-xs font-bold",
                              design.status === "Completed"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : design.status === "Processing"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                : design.status === "Failed"
                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                            )}
                          >
                            {design.status}
                          </div>
                        )}

                        <Image
                          src={design.imageDetails.url}
                          alt={design.title}
                          fill
                          className="object-cover  "
                          sizes={
                            viewMode === "list"
                              ? "33vw"
                              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          }
                          onError={(e) => {
                            console.error(
                              "Failed to load image:",
                              design.imageDetails.url
                            );
                            e.currentTarget.src = "/placeholder-image.jpg";
                          }}
                          loading="lazy"
                        />

                        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                          <Heart className="h-3 w-3 fill-white" />
                          <span>{design.likes}</span>
                        </div>
                      </div>
                    </AspectRatio>
                  </div>

                  <div
                    className={cn(
                      "flex-1 p-4",
                      viewMode === "list" && "flex flex-col justify-center"
                    )}
                  >
                    <CardHeader className="p-0 pb-2">
                      <CardTitle className="text-lg font-bold line-clamp-1">
                        {design.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-0 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">
                            @{design.owner.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {timeAgo(design.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(design.createdAt)}
                      </div>
                      <div className="w-full text-center">
                        {" "}
                        <Button className="w-3/5">View</Button>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>

            <div ref={observerRef} className="h-20" />

            {loading && (
              <div className="flex flex-col items-center justify-center py-8">
                <Spinner className="h-8 w-8 text-primary mb-2" />
                <p className="text-lg">Loading more designs...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Please wait while we fetch more designs
                </p>
              </div>
            )}

            {!hasMore && fetchedDesignData.length > 0 && (
              <div className="text-center py-8 border-t">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">
                  You&apos;ve reached the end!
                </h3>
                <p className="text-muted-foreground mb-6">
                  You&apos;ve seen all {fetchedDesignData.length} designs. Check
                  back later for more!
                </p>
                <Button onClick={handleRefresh}>Refresh Designs</Button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="fixed bottom-6 right-6">
        <Button
          size="lg"
          className="rounded-full h-14 w-14 shadow-xl"
          onClick={() => router.push("/upload")}
        >
          <span className="text-2xl">+</span>
        </Button>
      </div>
    </div>
  );
}
