export type Review = {
  name: string;
  role: string;
  text: string;
  photo?: string;
};

export const REVIEWS: Review[] = [
  {
    name: "Lukáš Hubka",
    role: "Art Director",
    photo: "/reviews/lukas.jpg",
    text: "Marek is able to combine his technical skills with his experience in digital marketing, which greatly benefits the development of websites and applications. As a designer, I most value his ability to understand what needs to be done for successful implementation — before the implementation even begins.",
  },
  {
    name: "Filip Vašulín",
    role: "Co-Founder at Wonder Makers",
    photo: "/reviews/filip.jpg",
    text: "Marek possesses a broad range of knowledge across the entire spectrum of marketing. This multidisciplinary overlap is an advantage for any company. At the same time, Marek has experience in project management, which further highlights his ability to execute set decisions.",
  },
  {
    name: "Miroslav Pecka",
    role: "Web & Analytics Consultant",
    text: "I appreciate Marek's enthusiasm and business-oriented way of thinking. Combined with his ability to understand how things work technically and to communicate and translate information to and from the company, I consider Marek a very valuable member of the Easy Software marketing team.",
  },
  {
    name: "Martin Štěpaník",
    role: "ex-CEO Targito",
    text: "Marek has extensive knowledge in the field of digital marketing. At Targito, he significantly contributed to finalizing and launching the company's new website. We look forward to further collaboration with Marek in the areas of digital marketing!",
  },
  {
    name: "Michaela Zedníková",
    role: "Organization Designer & Culture Shaper",
    text: "I met Marek during the project of analysing and implementing new processes in digital marketing agency In creative. Even though the project was not completed entirely Marek showed good process thinking abilities and potential in process design. The cooperation with Marek was an inspiring part of the project.",
  },
  {
    name: "Vít Mačuda",
    role: "Co-founder RunningFox, PPC Expert",
    text: "Marek is a hard worker with a sincere heart. Cooperation with him is very rewarding after finding common tune. He is inspiring with his dedication to the job related topics, his ideas and organizational skills. I am looking forward to continue working with Marek in my future projects.",
  },
  {
    name: "Mikoláš Voborský",
    role: "Founder at Apadore",
    photo: "/reviews/mikolas.jpg",
    text: "We were able to make a great progress in the early stages of our marketing efforts thanks to Marek's wide expertise.",
  },
];
