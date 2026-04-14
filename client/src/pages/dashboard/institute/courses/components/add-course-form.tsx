import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useState } from "react";
import {
  courseFormSchema,
  type CourseFormValues,
} from "@/schema/auth/sign-up-schema";
import { useForm, useFieldArray } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

interface AddCourseFormProps {
  /** Called with the new course id so the parent can redirect to course detail to add resources */
  onSuccess?: (courseId?: number) => void;
  onCancel?: () => void;
}

const CONTENT_TYPES = [
  { value: "video", label: "Video" },
  { value: "link", label: "Link" },
  { value: "image", label: "Image" },
  { value: "document", label: "Document" },
] as const;

const AddCourseForm = ({ onSuccess, onCancel }: AddCourseFormProps) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<
    Array<{ id: number; name: string }>
  >([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [tags, setTags] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      duration_hours: undefined,
      price: undefined,
      max_students: undefined,
      content: [{ title: "", content_type: "video", url: "", sort_order: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "content",
  });

  useEffect(() => {
    api
      .get("/category/list")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => setCategories([]));
    api
      .get("/tag/list")
      .then((res) => setTags(res.data.tags || []))
      .catch(() => setTags([]));
  }, []);

  const onSubmit = async (data: CourseFormValues) => {
    setLoading(true);
    try {
      const submitData = {
        title: data.title,
        description: data.description || undefined,
        duration_hours: data.duration_hours
          ? parseInt(data.duration_hours)
          : undefined,
        price: data.price ? parseFloat(data.price) : undefined,
        max_students: data.max_students
          ? parseInt(data.max_students)
          : undefined,
        content: data.content.map((item, index) => ({
          title: item.title,
          content_type: item.content_type,
          url: item.url || undefined,
          sort_order: index,
        })),
        category_id: selectedCategoryId
          ? parseInt(selectedCategoryId)
          : undefined,
        tag_ids:
          selectedTagIds.length > 0
            ? selectedTagIds.map((id) => parseInt(id))
            : undefined,
      };

      const response = await api.post("/course/create", submitData);

      if (response.status === 201) {
        const courseId = response.data?.course?.id;
        toast.success(
          courseId
            ? "Course created! You can add more content on the course page."
            : "Course created successfully!"
        );
        form.reset();
        onSuccess?.(courseId);
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage =
        error.response?.data?.message || "Failed to create course";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-primary">Add New Course</h2>
        <p className="text-sm text-muted-foreground">
          Create a new course for your institute
        </p>
      </div>

      <Separator />

      <Form {...form}>
        <form
          className="space-y-4 w-full"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Title *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter course title"
                      disabled={loading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter course description (optional)"
                      disabled={loading}
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FormLabel>Category</FormLabel>
                <Select
                  value={selectedCategoryId}
                  onValueChange={setSelectedCategoryId}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <FormLabel>Tags</FormLabel>
                <div className="flex flex-wrap gap-2 mt-1">
                  {tags.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No tags configured by admin.
                    </p>
                  ) : (
                    tags.map((tag) => {
                      const isSelected = selectedTagIds.includes(
                        String(tag.id)
                      );
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() =>
                            setSelectedTagIds((prev) =>
                              prev.includes(String(tag.id))
                                ? prev.filter((id) => id !== String(tag.id))
                                : [...prev, String(tag.id)]
                            )
                          }
                          className={`px-2 py-1 rounded-full text-xs border transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background text-muted-foreground border-border hover:bg-muted"
                          }`}
                          disabled={loading}
                        >
                          {tag.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="duration_hours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (Hours)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 40"
                        disabled={loading}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (NPR)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 5000"
                        disabled={loading}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="max_students"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Students</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 50"
                        disabled={loading}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />
            <div>
              <div className="flex items-center justify-between mb-2">
                <FormLabel className="text-base">
                  Course content (at least one required) *
                </FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      title: "",
                      content_type: "video",
                      url: "",
                      sort_order: fields.length,
                    })
                  }
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add item
                </Button>
              </div>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex flex-wrap items-end gap-3 p-3 rounded-lg border bg-muted/30 mb-3"
                >
                  <FormField
                    control={form.control}
                    name={`content.${index}.title`}
                    render={({ field: f }) => (
                      <FormItem className="flex-1 min-w-[140px]">
                        <FormLabel className="text-xs">Title</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Introduction video"
                            disabled={loading}
                            {...f}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`content.${index}.content_type`}
                    render={({ field: f }) => (
                      <FormItem className="w-[120px]">
                        <FormLabel className="text-xs">Type</FormLabel>
                        <Select
                          disabled={loading}
                          value={f.value}
                          onValueChange={f.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CONTENT_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`content.${index}.url`}
                    render={({ field: f }) => (
                      <FormItem className="flex-1 min-w-[160px]">
                        <FormLabel className="text-xs">
                          URL (optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://..."
                            disabled={loading}
                            {...f}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    disabled={loading || fields.length <= 1}
                    className="shrink-0"
                    title="Remove content item"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              {form.formState.errors.content?.message && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.content.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Creating..." : "Create Course"}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
};

export default AddCourseForm;
