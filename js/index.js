document.addEventListener('DOMContentLoaded', async () => {
    const recipes = await db.getRecipes();
    const recipeOfDayId =
        localStorage.getItem('foodie_recipe_of_day');

    const recipeOfDay =
        recipes.find(r => r.id == recipeOfDayId)
        || recipes[0];

    const rotdContainer =
        document.getElementById('recipeOfDayContainer');

    rotdContainer.innerHTML = `
    <div class="card bg-dark text-white border-0 rounded-4 overflow-hidden"
        style="height: 250px; cursor: pointer; transition: transform 0.3s ease;"
        onclick="window.location.href='resep-detail.html?id=${recipeOfDay.id}'">

        <img src="${recipeOfDay.image}"
            class="card-img w-100 h-100"
            style="object-fit: cover; opacity: 0.7;">

        <div class="card-img-overlay d-flex flex-column justify-content-end p-4">

            <h3 class="card-title fw-bold">
                ${recipeOfDay.title}
            </h3>

            <div class="d-flex gap-2 mt-2">

                <span class="badge bg-warning text-dark">
                    <i class="fa-solid fa-star"></i>
                    ${recipeOfDay.rating || 0}
                </span>

                <span class="badge bg-light text-dark">
                    <i class="fa-solid fa-heart text-danger"></i>
                    ${recipeOfDay.likes || 0}
                </span>

            </div>
        </div>
    </div>
`;
    const container = document.getElementById('trending-container');

    // Just display only approved recipes for trending list
    const approvedRecipes = recipes.filter(r => r.status === 'approved');

    const trendingHTML = approvedRecipes.slice(0, 4).map(recipe => `
                <div class="col-md-3 mb-4">
                    <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden card-hover" style="cursor: pointer; transition: all 0.3s ease;" onclick="window.location.href='resep-detail.html?id=${recipe.id}'">
                        <img src="${recipe.image}" class="card-img-top" alt="${recipe.title}" style="height: 180px; object-fit: cover;">
                        <div class="card-body p-3">
                            <h6 class="card-title text-truncate fw-bold text-dark mb-1">${recipe.title}</h6>
                            <p class="text-muted small mb-2"><i class="fa-solid fa-user-ninja text-warning me-1"></i> ${recipe.author}</p>
                            <div class="d-flex justify-content-between small text-muted pt-2 border-top">
                                <span><i class="fa-solid fa-star text-warning me-1"></i>${recipe.rating}</span>
                                <span><i class="fa-solid fa-heart text-danger me-1"></i>${recipe.likes}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');

    if (container) container.innerHTML = trendingHTML;
});