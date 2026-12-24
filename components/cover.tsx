export default function Cover({ small = false, title = '회귀했더니 로또 407억' }: { small?: boolean; title?: string }) {
  return <div className={`cover ${small ? 'cover-small' : ''}`} aria-label={`${title} 표지`}>
    <span className="cover-edition">A SECOND CHANCE</span><span className="cover-rule" />
    <div className="cover-title">{title === '회귀했더니 로또 407억' ? <>회귀했더니<br /><strong>로또<br /><em>407</em>억</strong></> : <strong className="custom-cover-title">{title}</strong>}</div>
    <div className="cover-orbits" aria-hidden="true"><i /><i /><i /></div>
    <span className="cover-bottom">다시 시작하는 인생의 첫 페이지</span>
  </div>;
}
