import {createFileRoute} from '@tanstack/react-router';
import {ExperienceWordcloudStage} from '@/components/launch-space/ExperienceWordcloud';
export const Route=createFileRoute('/notwork-sahne')({head:()=>({meta:[{title:'notwork sahne · canlı ekran'},{name:'robots',content:'noindex,nofollow'}]}),component:ExperienceWordcloudStage});
