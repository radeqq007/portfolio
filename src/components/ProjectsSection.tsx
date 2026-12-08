import ProjectsHeader from "@/components/ProjectsHeader";
import ProjectsList from "@/components/ProjectsList";

const ProjectsSection = () => {
  return (
    <div className="py-20" id="projects">
      <div data-pin-section className="relative w-full h-200 bg-blackish">
        <ProjectsHeader />
        <ProjectsList />
      </div>
    </div>
  );
};

export default ProjectsSection;
