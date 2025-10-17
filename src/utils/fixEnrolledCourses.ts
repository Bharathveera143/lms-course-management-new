export const fixEnrolledCourses = (arr: any[]): any[] => {
  const flat: any[] = [];
  const helper = (a: any) => {
    a.forEach((el: any) => {
      if (Array.isArray(el)) helper(el);
      else flat.push(el);
    });
  };
  helper(arr);
  return flat;
};
