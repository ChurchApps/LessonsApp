"use client";

import { useState } from "react";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { ArrayHelper } from "@churchapps/apphelper";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/curriculum.module.css";
import { ProgramInterface, StudyCategoryInterface, StudyInterface } from "@/helpers/interfaces";

interface Props {
  studyCategories: StudyCategoryInterface[];
  studies: StudyInterface[];
  program: ProgramInterface;
}

export function CategoriesAndStudies(props: Props) {
  const [category, setCategory] = useState("");

  const getCategoryList = () => {
    const categories = ArrayHelper.getUniqueValues(props.studyCategories, "categoryName").sort();
    const tabs: React.JSX.Element[] = [];
    categories.forEach(name => {
      tabs.push(<Tab label={name} value={name} key={name} />);
    });
    return (
      <Tabs
        variant="scrollable"
        aria-label="Study categories"
        value={category}
        onChange={(_e, newValue) => setCategory(newValue)}
>
        <Tab value="" label="All" />
        {tabs}
      </Tabs>
    );
  };

  const studies = category ? props.studyCategories
    .filter(sc => sc.categoryName === category)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .flatMap(sc => props.studies.filter(study => study.id === sc.studyId)) : props.studies;

  return (
    <>
      {!!props.studyCategories.length && getCategoryList()}
      <div className={styles.catalog}>
        {studies.map(study => (
          <Link key={study.id} href={`/${props.program.slug}/${study.slug}`}>
            {study.image && <Image src={study.image} alt="" width={480} height={270} />}
            <h3>{study.name}</h3>
            {!!study.lessonCount && <strong>{study.lessonCount} {study.lessonCount === 1 ? "lesson" : "lessons"}</strong>}
            <p>{study.shortDescription}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
