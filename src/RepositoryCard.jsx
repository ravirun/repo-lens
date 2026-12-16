export default function RepositoryCard({data}) {
  return (
    <article>
      <h2>{data.name}</h2>
      {data.description && <p>{data.description}</p>}
      <p>Stars: {data.stars}</p>
    </article>
  )
}