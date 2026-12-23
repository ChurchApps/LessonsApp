import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { Book as BookIcon, Cancel as CancelIcon, Delete as DeleteIcon, Edit as EditIcon, Image as ImageIcon, Save as SaveIcon } from "@mui/icons-material";
import { Alert, Box, Button, FormControl, IconButton, InputLabel, MenuItem, Paper, Select, Stack, TextField, Typography } from "@mui/material";
import { SlugHelper } from "@churchapps/apphelper";
import { Controller, useForm } from "react-hook-form";
import { ApiHelper, LessonInterface, ProgramInterface, StudyInterface } from "@/helpers";
import { findSlugConflict } from "@/helpers/slugConflict";

const ImageEditor = dynamic(() => import("./ImageEditor").then(mod => ({ default: mod.ImageEditor })), { loading: () => <div>Loading image editor...</div> });

interface Props { lesson: LessonInterface; updatedCallback: (lesson: LessonInterface | null) => void; onClose?: () => void; }

interface FormValues { name: string; title: string; slug: string; description: string; videoEmbedUrl: string; live: string; sort: string | number; image: string; bottomLine: string; verse: string; parentQuestion: string; parentNote: string; }

const LessonEdit = React.memo((props: Props) => {
  const [study, setStudy] = useState<StudyInterface>({});
  const [program, setProgram] = useState<ProgramInterface>({});
  const [showImageEditor, setShowImageEditor] = useState<boolean>(false);
  const [error, setError] = useState("");
  const [slugWarning, setSlugWarning] = useState("");
  const [warnedSlug, setWarnedSlug] = useState("");
  const [checked, setChecked] = useState<boolean>();
  const [slugCheckError, setSlugCheckError] = useState(false);

  const { register, handleSubmit, reset, control, watch, setValue, formState } = useForm<FormValues>({ defaultValues: { name: "", title: "", slug: "", description: "", videoEmbedUrl: "", live: "false", sort: "", image: "", bottomLine: "", verse: "", parentQuestion: "", parentNote: "" } });
  const e = formState.errors;
  const image = watch("image");
  const slug = watch("slug");
  const summaryErrors: string[] = [];
  if (e.name?.message) summaryErrors.push(e.name.message);
  if (slugCheckError) summaryErrors.push("Please check Url Slug");

  const handleCancel = () => props.updatedCallback(props.lesson);

  const loadStudy = (studyId: string) => {
    ApiHelper.get("/studies/" + studyId, "LessonsApi").then((s: StudyInterface) => {
      setStudy(s);
      ApiHelper.get("/programs/" + s.programId, "LessonsApi").then((data: ProgramInterface) => setProgram(data));
    });
  };

  const handleImageUpdated = (dataUrl: string) => {
    setValue("image", dataUrl);
    setShowImageEditor(false);
  };

  const onValid = async (values: FormValues) => {
    if (!checked) { setSlugCheckError(true); return; }
    setSlugCheckError(false);
    const l: LessonInterface = {
      ...props.lesson,
      name: values.name,
      title: values.title,
      slug: values.slug,
      description: values.description,
      videoEmbedUrl: values.videoEmbedUrl,
      bottomLine: values.bottomLine,
      verse: values.verse,
      parentQuestion: values.parentQuestion,
      parentNote: values.parentNote,
      live: values.live === "true",
      sort: parseInt(String(values.sort)) || 0,
      image: values.image
    };
    setError("");
    try {
      // Warn once per slug; saving again keeps it, so a record that already shares a slug can still be edited.
      if (l.slug && l.slug !== warnedSlug) {
        const conflict = findSlugConflict(l, await ApiHelper.get("/lessons/study/" + l.studyId, "LessonsApi"));
        if (conflict) {
          setWarnedSlug(l.slug);
          setSlugWarning(`Another lesson (${conflict.name || "unnamed"}) already uses this URL slug, so only one of them can be opened from its link. Change the slug, or press Save again to keep it.`);
          return;
        }
      }
      setSlugWarning("");
      const data: LessonInterface[] = await ApiHelper.post("/lessons", [l], "LessonsApi");
      props.updatedCallback(data[0]);
    } catch (err) { setError((err instanceof Error ? err.message : "") || "Unable to save."); }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you wish to permanently delete this lesson?")) return;
    setError("");
    try {
      await ApiHelper.delete("/lessons/" + props.lesson.id!.toString(), "LessonsApi");
      props.onClose?.();
      props.updatedCallback(null);
    } catch (err) { setError((err instanceof Error ? err.message : "") || "Unable to delete."); }
  };

  const handleImageClick = (ev: React.MouseEvent) => { ev.preventDefault(); setShowImageEditor(true); };
  const handleSlugValidation = () => {
    setValue("slug", SlugHelper.slugifyString(slug, "urlSlug"));
    setChecked(true);
    setSlugCheckError(false);
  };

  useEffect(() => {
    if (props.lesson) {
      setSlugWarning("");
      setWarnedSlug("");
      reset({
        name: props.lesson.name || "",
        title: props.lesson.title || "",
        slug: props.lesson.slug || "",
        description: props.lesson.description || "",
        videoEmbedUrl: props.lesson.videoEmbedUrl || "",
        bottomLine: props.lesson.bottomLine || "",
        verse: props.lesson.verse || "",
        parentQuestion: props.lesson.parentQuestion || "",
        parentNote: props.lesson.parentNote || "",
        live: props.lesson.live ? "true" : "false",
        sort: props.lesson.sort ?? "",
        image: props.lesson.image || ""
      });
      loadStudy(props.lesson.studyId || "");
      setChecked(!!props.lesson.slug);
    }
  }, [props.lesson, reset]);

  if (!props.lesson) return <></>;

  return (
    <>
      <Paper sx={{ borderRadius: 2, border: "1px solid var(--admin-border)", boxShadow: "var(--admin-shadow-sm)", overflow: "hidden" }}>
        <Box sx={{ p: 2, borderBottom: "1px solid var(--admin-border)", backgroundColor: "var(--c1l7)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <BookIcon sx={{ color: "var(--c1d2)", fontSize: "1.5rem" }} />
            <Typography variant="h6" sx={{ color: "var(--c1d2)", fontWeight: 600, lineHeight: 1, fontSize: "1.25rem" }}>{props.lesson.id ? "Edit Lesson" : "Add Lesson"}</Typography>
            {study.name && <Typography variant="body2" sx={{ color: "var(--c1d1)", fontStyle: "italic", ml: 1 }}>in {study.name}</Typography>}
          </Stack>
        </Box>

        <Box sx={{ p: 3 }}>
          {summaryErrors.length > 0 && <Alert severity="error" sx={{ mb: 2 }}>{summaryErrors.map((msg) => <div key={msg}>{msg}</div>)}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Stack spacing={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Lesson Image</Typography>
              {showImageEditor ? (
                <Box sx={{ minHeight: 200 }}>
                  <ImageEditor updatedFunction={handleImageUpdated} imageUrl={image} onCancel={() => setShowImageEditor(false)} />
                </Box>
              ) : (
                <Paper variant="outlined" sx={{ p: 2, textAlign: "center", cursor: "pointer", backgroundColor: "var(--admin-bg-light)", "&:hover": { backgroundColor: "var(--admin-bg)" }, minHeight: 160, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }} onClick={handleImageClick}>
                  {image ? (
                    <img src={image} alt="Lesson" style={{ maxWidth: "100%", maxHeight: "180px", objectFit: "cover", borderRadius: "4px" }} />
                  ) : (
                    <>
                      <ImageIcon sx={{ fontSize: "3rem", color: "var(--text-secondary)", mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">Click to add image</Typography>
                    </>
                  )}
                </Paper>
              )}
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Controller
                control={control}
                name="live"
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Live</InputLabel>
                    <Select {...field} label="Live">
                      <MenuItem value="false">No</MenuItem>
                      <MenuItem value="true">Yes</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <TextField fullWidth label="Order" type="number" placeholder="1" {...register("sort")} />
            </Box>

            <TextField fullWidth label="Lesson Name" placeholder="Lesson 1" error={!!e.name} helperText={e.name?.message} {...register("name", { required: "Please enter a lesson name." })} />
            <TextField fullWidth label="Title" placeholder="Jesus Feeds 5,000" {...register("title")} />

            {checked ? (
              <Paper variant="outlined" sx={{ p: 2, backgroundColor: "var(--admin-bg-light)" }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">URL Slug</Typography>
                  <IconButton size="small" onClick={() => setChecked(false)} color="primary">
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Stack>
                <Typography variant="body1" sx={{ fontFamily: "monospace", mb: 1 }}>{slug}</Typography>
                <Typography variant="body2" component="a" href={`https://lessons.church/${program?.slug}/${study?.slug}/${slug}/`} target="_blank" rel="noopener noreferrer" sx={{ color: "var(--c1)", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
                  https://lessons.church/{program?.slug}/{study?.slug}/{slug}/
                </Typography>
              </Paper>
            ) : (
              <TextField fullWidth label="URL Slug" helperText="Make sure to check before saving" {...register("slug")} InputProps={{ endAdornment: (<Button variant="contained" size="small" onClick={handleSlugValidation}>Check</Button>) }} />
            )}

            <TextField fullWidth multiline rows={3} label="Description" {...register("description")} />

            <Box data-testid="parent-take-home-fields">
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Parent take-home</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Parents see this on their B1 group after class. Bottom line and one question matter more than an overview.
              </Typography>
              <Stack spacing={2}>
                <TextField fullWidth label="Bottom line" placeholder="God keeps His promises." {...register("bottomLine")} />
                <TextField fullWidth label="Verse" placeholder="Genesis 9:13 — I have set my rainbow in the clouds…" {...register("verse")} />
                <TextField fullWidth label="Question" placeholder="What is one promise God has kept in our family?" {...register("parentQuestion")} />
                <TextField fullWidth multiline rows={3} label="Optional note" helperText="Optional extra. Hidden from parents when empty." {...register("parentNote")} />
              </Stack>
            </Box>

            <TextField fullWidth label="Video Embed URL" placeholder="https://www.youtube.com/embed/..." {...register("videoEmbedUrl")} />
          </Stack>
        </Box>

        {slugWarning && <Alert severity="warning" sx={{ mx: 3, mb: 2 }}>{slugWarning}</Alert>}
        <Box sx={{ p: 2, borderTop: "1px solid var(--admin-border)", backgroundColor: "var(--admin-bg)", display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button size="small" startIcon={<SaveIcon />} onClick={handleSubmit(onValid)} disabled={formState.isSubmitting} variant="contained" sx={{ backgroundColor: "var(--c1)", "&:hover": { backgroundColor: "var(--c1d1)" } }}>Save</Button>
          <Button size="small" startIcon={<CancelIcon />} onClick={handleCancel} variant="outlined" sx={{ color: "var(--c1d2)", borderColor: "var(--c1d2)" }}>Cancel</Button>
          {props.lesson.id && (
            <IconButton size="small" onClick={handleDelete} sx={{ color: "#d32f2f", "&:hover": { backgroundColor: "rgba(211, 47, 47, 0.1)" } }} title="Delete lesson">
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      </Paper>
    </>
  );
});

LessonEdit.displayName = "LessonEdit";

export { LessonEdit };
