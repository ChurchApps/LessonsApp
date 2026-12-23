import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import React from "react";
import { Container } from "@mui/material";
import { ApiHelper, DateHelper } from "@churchapps/apphelper";
import { Layout } from "@/components/Layout";
import { loadClassroom } from "@/helpers/classroomLoader";
import { EnvironmentHelper } from "@/helpers/EnvironmentHelper";
import { MetaHelper } from "@/helpers/MetaHelper";
import { ScheduleInterface } from "@/helpers/interfaces";

type PageParams = { id: string };

export async function generateMetadata(): Promise<Metadata> { return MetaHelper.getMetaData(); }

export default async function Classroom({ params }: { params: Promise<PageParams> }) {
  EnvironmentHelper.init();
  const loadData = async () => {
    const { id } = await params;
    const classroom = await loadClassroom(ApiHelper.getConfig("LessonsApi")!.url, id);
    if (!classroom) notFound();
    const schedules: ScheduleInterface[] = await ApiHelper.getAnonymous("/schedules/public/classroom/" + classroom.id, "LessonsApi");
    return { classroom, schedules };
  };

  const { classroom, schedules } = await loadData();

  const getRows = () => {
    const result: React.JSX.Element[] = [];
    schedules?.forEach(s => {
      result.push(<Link href={"/b1/venue/" + s.venueId + "?classroomId=" + classroom?.id} className="bigLink">
        {DateHelper.getShortDate(DateHelper.toDate(s.scheduledDate))}
        <span>{s.displayName}</span>
      </Link>);
    });

    return result;
  };

  const checkRedirect = () => {
    if (schedules) {
      let notExpired: ScheduleInterface[] = [];
      const cutOff = new Date();
      cutOff.setDate(cutOff.getDate() - 5);
      schedules.forEach(s => { if (DateHelper.toDate(s.scheduledDate) >= cutOff) notExpired.push(s); });

      if (notExpired.length > 0) {
        notExpired = notExpired.sort((a, b) => {
          const dateA = DateHelper.toDate(a.scheduledDate);
          const dateB = DateHelper.toDate(b.scheduledDate);
          return dateA < dateB ? -1 : 1;
        });
        let redirectUrl = "/b1/venue/" + notExpired[0].venueId + "?classroomId=" + classroom?.id;
        if (notExpired[0].externalProviderId) redirectUrl += "&externalProviderId=" + notExpired[0].externalProviderId;
        redirect(redirectUrl);
      }
    }
  };

  checkRedirect();

  return (
    <Layout withoutNavbar={true} withoutFooter={true}>
      <Container fixed>
        <h1>{classroom?.name}</h1>
      </Container>
      {getRows()}
      <br />
    </Layout>
  );
}
