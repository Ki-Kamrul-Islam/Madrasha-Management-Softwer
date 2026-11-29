import bn from "./bn.js";
import en from "./en.js";
import academicsBn from "./modules/academics.bn.js";
import academicsEn from "./modules/academics.en.js";
import admissionsBn from "./modules/admissions.bn.js";
import admissionsEn from "./modules/admissions.en.js";
import employeesBn from "./modules/employees.bn.js";
import employeesEn from "./modules/employees.en.js";
import studentsBn from "./modules/students.bn.js";
import studentsEn from "./modules/students.en.js";

// প্রতিটি Module-এর অনুবাদ আলাদা ফাইলে থাকে এবং এখানে মূল অভিধানের সঙ্গে মিশে যায় (deep merge)।
// নতুন Module: modules/xxx.en.js ও xxx.bn.js বানিয়ে নিচের তালিকায় যোগ করুন।
const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);
const merge = (base, extra) => {
    const out = { ...base };
    for (const [key, value] of Object.entries(extra))
        out[key] =
            isObject(value) && isObject(out[key]) ?
                merge(out[key], value)
            :   value;
    return out;
};
const combine = (base, ...extras) => extras.reduce(merge, base);

export const dictionaries = {
    bn: combine(bn, studentsBn, admissionsBn, employeesBn, academicsBn),
    en: combine(en, studentsEn, admissionsEn, employeesEn, academicsEn),
};
export const supportedLanguages = [
    { code: "bn", short: "বাং" },
    { code: "en", short: "EN" },
];
export const DEFAULT_LANGUAGE = "bn";

/** "dashboard.title" ধরনের key থেকে মান খোঁজে; না পেলে ইংরেজি, তারপর key নিজেই। */
export function translate(lang, key) {
    const read = (dict) =>
        key.split(".").reduce((o, k) => (o ? o[k] : undefined), dict);
    return read(dictionaries[lang]) ?? read(dictionaries.en) ?? key;
}
