import { redirect } from 'next/navigation'

// /dashboard 접속 시 바로 /dashboard/verses 로 이동
export default function DashboardPage() {
  return redirect('/dashboard/verses')
}
